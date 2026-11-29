// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest';
import {
	backlogSummaries,
	duration,
	groupEvents,
	groupNote,
	groupTitle,
	isBacklog,
	openSince,
	pairOf,
	unreadGroups
} from './event-groups.ts';
import type { FleetEvent } from './notifications.ts';

let next = 1;
function ev(over: Partial<FleetEvent>): FleetEvent {
	return {
		id: next++,
		time: '2026-11-20T10:00:00Z',
		name: 'x',
		severity: 'info',
		fleet: 'vps',
		title: 't',
		...over
	};
}
const kuma = (phase: 'Down' | 'Up', time: string, title = 'Sure') =>
	ev({
		name: 'alert.uptime-kuma',
		severity: 'warning',
		title,
		time,
		message: `[${title}] [${phase === 'Down' ? '🔴' : '✅'} ${phase}] connection refused`
	});

describe('pairOf', () => {
	it('reads Uptime Kuma downs and ups from the message', () => {
		expect(pairOf(kuma('Down', '2026-11-20T10:00:00Z'))?.phase).toBe('down');
		expect(pairOf(kuma('Up', '2026-11-20T10:00:00Z'))?.phase).toBe('up');
		expect(pairOf(ev({ name: 'alert.dozzle', message: 'panic: oops' }))).toBeNull();
		// A monitor named like a phase is not one.
		expect(pairOf(ev({ name: 'alert.uptime-kuma', message: '[Backup] nothing' }))).toBeNull();
	});
	it('pairs a failed apply with the next success of the same stack', () => {
		const down = pairOf(ev({ name: 'apply.failed', stack: 'web' }));
		const up = pairOf(ev({ name: 'apply.succeeded', stack: 'web' }));
		expect(down?.phase).toBe('down');
		expect(up?.phase).toBe('up');
		expect(down?.subject).toBe(up?.subject);
		expect(pairOf(ev({ name: 'apply.succeeded', stack: 'db' }))?.subject).not.toBe(down?.subject);
		expect(pairOf(ev({ name: 'apply.rolled_back', stack: 'web' }))?.subject).toBe(down?.subject);
		expect(pairOf(ev({ name: 'container.crashed', stack: 'web' }))).toBeNull();
	});
	it('pairs container problems with their recovery by stack, host and subject', () => {
		const c = (name: string, over: Partial<FleetEvent> = {}) =>
			pairOf(ev({ name, stack: 'web', host: 'nas', subject: 'web-1', ...over }));
		expect(c('container.unhealthy')?.phase).toBe('down');
		expect(c('container.healthy')?.phase).toBe('up');
		expect(c('container.healthy')?.subject).toBe(c('container.unhealthy')?.subject);
		for (const down of ['container.crashed', 'container.crash_loop', 'container.oom']) {
			expect(c(down)?.phase).toBe('down');
			expect(c(down)?.subject).toBe(c('container.recovered')?.subject);
		}
		expect(c('container.recovered')?.phase).toBe('up');
		// Health and crashes are separate outages; other containers, stacks and hosts too.
		expect(c('container.healthy')?.subject).not.toBe(c('container.recovered')?.subject);
		const base = c('container.unhealthy')?.subject;
		expect(c('container.unhealthy', { subject: 'web-2' })?.subject).not.toBe(base);
		expect(c('container.unhealthy', { stack: 'db' })?.subject).not.toBe(base);
		expect(c('container.unhealthy', { host: 'vps' })?.subject).not.toBe(base);
		// A container outside a stack pairs too.
		expect(c('container.unhealthy', { stack: undefined })?.subject).toBe(
			c('container.healthy', { stack: undefined })?.subject
		);
		// An older server sends no subject: no pairing.
		expect(c('container.unhealthy', { subject: undefined })).toBeNull();
		expect(c('container.toString')).toBeNull();
	});
	it('pairs an unreachable host with its return by fleet and subject', () => {
		const h = (name: string, over: Partial<FleetEvent> = {}) =>
			pairOf(ev({ name, host: 'a', subject: 'nas', ...over }));
		expect(h('host.unreachable')?.phase).toBe('down');
		expect(h('host.reachable')?.phase).toBe('up');
		// Another machine may see it come back: the observer isn't part of the match.
		expect(h('host.reachable', { host: 'b' })?.subject).toBe(h('host.unreachable')?.subject);
		expect(h('host.reachable', { subject: 'vps' })?.subject).not.toBe(
			h('host.unreachable')?.subject
		);
		expect(h('host.reachable', { fleet: 'other' })?.subject).not.toBe(
			h('host.unreachable')?.subject
		);
		expect(h('host.unreachable', { subject: undefined })).toBeNull();
		expect(h('host.update_pending')).toBeNull();
		expect(h('node.drained')).toBeNull();
	});
	it('keeps fleets apart', () => {
		const a = pairOf(ev({ name: 'apply.failed', stack: 'web', fleet: 'a' }));
		const b = pairOf(ev({ name: 'apply.succeeded', stack: 'web', fleet: 'b' }));
		expect(a?.subject).not.toBe(b?.subject);
	});
});

describe('groupEvents', () => {
	it('collapses a down and its recovery into one resolved line', () => {
		const groups = groupEvents([
			kuma('Down', '2026-11-20T10:00:00Z'),
			kuma('Up', '2026-11-20T10:01:10Z')
		]);
		expect(groups).toHaveLength(1);
		const g = groups[0]!;
		expect(g.kind).toBe('outage');
		expect(g.failing).toBe(false);
		expect(g.count).toBe(2);
		expect(groupTitle(g)).toBe('Sure was down for 1 min');
		expect(groupNote(g)).toBe('');
	});

	it('keeps an outage open until it recovers, repeated downs included', () => {
		const groups = groupEvents([
			kuma('Down', '2026-11-20T10:00:00Z'),
			kuma('Down', '2026-11-20T11:00:00Z')
		]);
		expect(groups).toHaveLength(1);
		expect(groups[0]!.failing).toBe(true);
		expect(groups[0]!.open?.time).toBe('2026-11-20T10:00:00Z');
		expect(groupTitle(groups[0]!)).toBe('Sure');
	});

	it('counts flapping, and says when it is down again', () => {
		const flaps = [
			kuma('Down', '2026-11-20T10:00:00Z'),
			kuma('Up', '2026-11-20T10:00:30Z'),
			kuma('Down', '2026-11-20T12:00:00Z'),
			kuma('Up', '2026-11-20T14:00:00Z')
		];
		const [g] = groupEvents(flaps);
		expect(g!.recovered).toBe(2);
		expect(groupTitle(g!)).toBe('Sure was down for 2 h');
		expect(groupNote(g!)).toBe('went down 2 times');

		const [again] = groupEvents([...flaps, kuma('Down', '2026-11-20T15:00:00Z')]);
		expect(again!.failing).toBe(true);
		expect(groupNote(again!)).toBe('down again; came back 2 times before');
	});

	it('describes a failed apply that later succeeded', () => {
		const [g] = groupEvents([
			ev({ name: 'apply.failed', severity: 'error', stack: 'web', time: '2026-11-20T10:00:00Z' }),
			ev({ name: 'apply.succeeded', stack: 'web', time: '2026-11-20T10:05:00Z' })
		]);
		expect(groupTitle(g!)).toBe('web failed to apply, then applied 5 min later');
		expect(g!.failing).toBe(false);
	});

	it('says how an open outage is open', () => {
		const [monitor] = groupEvents([kuma('Down', '2026-11-20T10:00:00Z')]);
		expect(openSince(monitor!)).toBe('down since');
		const failed = () => ev({ name: 'apply.failed', severity: 'error', stack: 'web', title: 'f' });
		const [apply] = groupEvents([
			failed(),
			ev({ name: 'apply.succeeded', stack: 'web' }),
			failed()
		]);
		expect(openSince(apply!)).toBe('failing since');
		expect(groupNote(apply!)).toBe('failing again; applied 1 time before');
		expect(groupTitle(apply!)).toBe('f');
	});

	it('describes container outages', () => {
		const c = (name: string, severity: string, time: string, title = name) =>
			ev({ name, severity, stack: 'web', host: 'nas', subject: 'web-1', title, time });
		const [health] = groupEvents([
			c('container.unhealthy', 'warning', '2026-11-20T10:00:00Z', 'web-1 is unhealthy'),
			c('container.healthy', 'info', '2026-11-20T10:03:00Z', 'web-1 is healthy again')
		]);
		expect(health!.kind).toBe('outage');
		expect(health!.failing).toBe(false);
		expect(groupTitle(health!)).toBe('web-1 was unhealthy for 3 min');

		const crashes = [
			c('container.crashed', 'warning', '2026-11-20T10:00:00Z', 'web-1 crashed'),
			c('container.crash_loop', 'error', '2026-11-20T10:02:00Z', 'web-1 keeps crashing'),
			c('container.recovered', 'info', '2026-11-20T10:14:00Z')
		];
		const [crash] = groupEvents(crashes);
		expect(crash!.count).toBe(3);
		expect(crash!.recovered).toBe(1);
		expect(groupTitle(crash!)).toBe('web-1 crashed, then recovered 14 min later');

		const [again] = groupEvents([
			...crashes,
			c('container.oom', 'error', '2026-11-20T11:00:00Z', 'web-1 ran out of memory')
		]);
		expect(again!.failing).toBe(true);
		expect(openSince(again!)).toBe('crashing since');
		expect(groupNote(again!)).toBe('crashing again; recovered 1 time before');
		expect(groupTitle(again!)).toBe('web-1 ran out of memory');

		const [open] = groupEvents([c('container.unhealthy', 'warning', '2026-11-20T10:00:00Z')]);
		expect(openSince(open!)).toBe('unhealthy since');
	});

	it('describes host outages', () => {
		const h = (name: string, severity: string, time: string, title: string) =>
			ev({ name, severity, host: 'a', subject: 'nas', title, time });
		const outage = [
			h('host.unreachable', 'error', '2026-11-20T10:00:00Z', 'nas is unreachable'),
			h('host.reachable', 'info', '2026-11-20T10:04:00Z', 'nas is reachable again')
		];
		const [g] = groupEvents(outage);
		expect(g!.kind).toBe('outage');
		expect(g!.failing).toBe(false);
		expect(groupTitle(g!)).toBe('nas was unreachable for 4 min');

		const [again] = groupEvents([
			...outage,
			h('host.unreachable', 'error', '2026-11-20T11:00:00Z', 'nas is unreachable')
		]);
		expect(again!.failing).toBe(true);
		expect(openSince(again!)).toBe('unreachable since');
		expect(groupNote(again!)).toBe('unreachable again; came back 1 time before');
		expect(groupTitle(again!)).toBe('nas is unreachable');
	});

	it('leaves container events without subject as plain events', () => {
		const groups = groupEvents([
			ev({
				name: 'container.unhealthy',
				severity: 'warning',
				stack: 'web',
				title: 'web-1 is unhealthy'
			}),
			ev({ name: 'container.healthy', stack: 'web', title: 'web-1 is healthy again' })
		]);
		expect(groups.map((g) => g.kind)).toEqual(['repeat', 'repeat']);
		expect(groups[1]!.failing).toBe(true);
	});

	it('groups the same warning on the same stack, apart from others', () => {
		const check = (time: string, stack = 'web') =>
			ev({ name: 'update.check_failed', severity: 'warning', stack, title: 'check failed', time });
		const groups = groupEvents([
			check('2026-11-20T10:00:00Z'),
			ev({ name: 'apply.succeeded', stack: 'db', title: 'db applied' }),
			check('2026-11-20T11:00:00Z'),
			check('2026-11-20T12:00:00Z'),
			check('2026-11-20T12:00:00Z', 'db')
		]);
		expect(groups.map((g) => [g.last.stack, g.count])).toEqual([
			['db', 1],
			['web', 3],
			['db', 1]
		]);
		const web = groups[1]!;
		expect(groupNote(web)).toBe('seen 3 times');
		expect(web.first.time).toBe('2026-11-20T10:00:00Z');
		expect(web.last.time).toBe('2026-11-20T12:00:00Z');
		expect(web.failing).toBe(true);
	});

	it('keeps a recovery with no down before it as a plain event', () => {
		const groups = groupEvents([kuma('Up', '2026-11-20T10:00:00Z')]);
		expect(groups[0]!.kind).toBe('repeat');
		expect(groups[0]!.failing).toBe(false);
	});

	it('orders groups by their newest event, and keeps keys stable', () => {
		const a = ev({ title: 'a' });
		const b = ev({ title: 'b' });
		const first = groupEvents([a, b]);
		expect(first.map((g) => g.last.title)).toEqual(['b', 'a']);
		const again = groupEvents([a, b, ev({ title: 'a' })]);
		expect(again.map((g) => g.last.title)).toEqual(['a', 'b']);
		expect(again.find((g) => g.last.title === 'a')!.key).toBe(
			first.find((g) => g.last.title === 'a')!.key
		);
	});
});

describe('unreadGroups', () => {
	it('counts groups new since the last visit, not every event, and not outages that are over', () => {
		const old = ev({ title: 'old' });
		const events = [
			old,
			kuma('Down', '2026-11-20T10:00:00Z'),
			kuma('Up', '2026-11-20T10:01:00Z'),
			kuma('Down', '2026-11-20T10:00:00Z', 'DNS'),
			...Array.from({ length: 12 }, () =>
				ev({ name: 'update.check_failed', severity: 'warning', title: 'check failed' })
			)
		];
		// The resolved outage doesn't count; the open one and the repeat count once each.
		expect(unreadGroups(events, old.id)).toBe(2);
		expect(unreadGroups(events, events.at(-1)!.id)).toBe(0);
		expect(unreadGroups(events, 0)).toBe(3);
	});
});

describe('backlog', () => {
	const now = Date.parse('2026-11-20T10:10:00Z');
	it('is more than five events, or any older than a few minutes', () => {
		const recent = () => ev({ time: '2026-11-20T10:09:30Z' });
		expect(isBacklog([], now)).toBe(false);
		expect(isBacklog([recent()], now)).toBe(false);
		expect(isBacklog(Array.from({ length: 5 }, recent), now)).toBe(false);
		expect(isBacklog(Array.from({ length: 6 }, recent), now)).toBe(true);
		expect(isBacklog([ev({ time: '2026-11-20T10:00:00Z' }), recent()], now)).toBe(true);
	});
	it('needs an event older than the newest of the poll too, not only than now', () => {
		// A host whose clock runs ten minutes behind: one event alone is no backlog.
		expect(isBacklog([ev({ time: '2026-11-20T10:00:00Z' })], now)).toBe(false);
		expect(
			isBacklog([ev({ time: '2026-11-20T09:59:00Z' }), ev({ time: '2026-11-20T10:00:00Z' })], now)
		).toBe(false);
		// The same clock, with days of events behind it: a backlog.
		expect(
			isBacklog([ev({ time: '2026-11-14T10:00:00Z' }), ev({ time: '2026-11-20T10:00:00Z' })], now)
		).toBe(true);
		// Unreadable times don't make one.
		expect(isBacklog([ev({ time: 'nonsense' })], now)).toBe(false);
	});
	it('summarises each fleet in one line, with what is still failing', () => {
		const fresh = [
			kuma('Down', '2026-11-14T10:00:00Z'),
			kuma('Up', '2026-11-14T10:01:00Z'),
			kuma('Down', '2026-11-14T10:00:00Z', 'DNS'),
			ev({ name: 'apply.failed', severity: 'error', stack: 'web', title: 'applying web failed' }),
			ev({ name: 'update.available', stack: 'db', title: 'db has updates' }),
			ev({ fleet: 'nas', title: 'other' })
		];
		expect(backlogSummaries(fresh)).toEqual([
			{
				fleet: 'vps',
				title: 'vps: 5 events while you were away, 2 still failing',
				body: 'Open Notifications to see them.'
			},
			{
				fleet: 'nas',
				title: 'nas: 1 event while you were away',
				body: 'Open Notifications to see them.'
			}
		]);
	});
});

describe('duration', () => {
	it('rounds down to a readable unit', () => {
		expect(duration(45_000)).toBe('45 s');
		expect(duration(70_000)).toBe('1 min');
		expect(duration(2 * 3600_000 + 1)).toBe('2 h');
		expect(duration(86400_000)).toBe('1 day');
		expect(duration(3 * 86400_000)).toBe('3 days');
		expect(duration(-5)).toBe('0 s');
	});
});
