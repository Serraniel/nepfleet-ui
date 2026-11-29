// SPDX-License-Identifier: AGPL-3.0-or-later
import type { FleetEvent } from './notifications.ts';

/**
 * Events grouped for the list, the unread count and backlog summaries:
 *
 * - **Outages:** something that went down and came back (an Uptime Kuma
 *   monitor through the alerts API, a stack whose apply failed and then
 *   succeeded, a container that was unhealthy or crashed and recovered, a
 *   host that was unreachable) is one line, and not unread once it is back.
 * - **Repeats:** the same event (name, fleet, host, stack and title, as the
 *   backend's dedup sees it) is one line with a count.
 */
export interface EventGroup {
	/** Stable across polls: for keyed lists. */
	key: string;
	/** 'outage' when it pairs downs with recoveries, 'repeat' otherwise. */
	kind: 'outage' | 'repeat';
	/** The first and the newest event of the group. */
	first: FleetEvent;
	last: FleetEvent;
	/** All events in the group. */
	count: number;
	/** Outages only: how often it went down and came back. */
	recovered: number;
	/** Outages only: the down still open, if it has not come back yet. */
	open?: FleetEvent;
	/** Outages only: how long the last recovered outage lasted, in ms. */
	lastDowntimeMs?: number;
	/** Still a problem: an open outage, or a repeat whose newest is a warning or an error. */
	failing: boolean;
}

type Phase = 'down' | 'up';

interface Pair {
	subject: string;
	phase: Phase;
}

// Uptime Kuma's webhook message starts "[name] [🔴 Down] …" or "[name] [✅ Up] …".
const KUMA_DOWN = /\[(?:\S+\s+)?down\]/i;
const KUMA_UP = /\[(?:\S+\s+)?up\]/i;

const where = (e: FleetEvent) => [e.fleet ?? '', e.host ?? ''].join('|');

/**
 * What an outage is of: a monitor, a stack's applies, a container's health
 * check or its crashes, or a machine that stopped answering.
 */
type OutageOf = 'monitor' | 'apply' | 'health' | 'crash' | 'host';

const outageOf = (g: EventGroup): OutageOf => {
	const n = g.first.name;
	if (n.startsWith('alert.')) return 'monitor';
	if (n.startsWith('host.')) return 'host';
	if (n === 'container.unhealthy' || n === 'container.healthy') return 'health';
	if (n.startsWith('container.')) return 'crash';
	return 'apply';
};

// Container problems and the recoveries nepfleet watch sends for them. They
// pair by the container (subject) on the same stack and host; events from a
// server without subject don't pair, and stay plain events.
const CONTAINER: Record<string, { of: 'health' | 'crash'; phase: Phase }> = {
	'container.unhealthy': { of: 'health', phase: 'down' },
	'container.healthy': { of: 'health', phase: 'up' },
	'container.crashed': { of: 'crash', phase: 'down' },
	'container.crash_loop': { of: 'crash', phase: 'down' },
	'container.oom': { of: 'crash', phase: 'down' },
	'container.recovered': { of: 'crash', phase: 'up' }
};

/** Whether an event opens or closes an outage, and of what. */
export function pairOf(e: FleetEvent): Pair | null {
	const c = Object.hasOwn(CONTAINER, e.name) ? CONTAINER[e.name] : undefined;
	if (c) {
		if (!e.subject) return null;
		return { subject: `${c.of}|${where(e)}|${e.stack ?? ''}|${e.subject}`, phase: c.phase };
	}
	// A host nepfleet watch saw go away and come back. subject is that host;
	// host is the machine that saw it, which can change when that one goes
	// down too, so it isn't part of the match.
	if (e.name === 'host.unreachable' || e.name === 'host.reachable') {
		if (!e.subject) return null;
		return {
			subject: `host|${e.fleet ?? ''}|${e.subject}`,
			phase: e.name === 'host.unreachable' ? 'down' : 'up'
		};
	}
	if (e.name.startsWith('alert.')) {
		const msg = e.message ?? '';
		const phase: Phase | null = KUMA_DOWN.test(msg) ? 'down' : KUMA_UP.test(msg) ? 'up' : null;
		if (phase) return { subject: `alert|${where(e)}|${e.name}|${e.title}`, phase };
		return null;
	}
	if (e.stack) {
		if (e.name === 'apply.failed' || e.name === 'apply.rolled_back')
			return { subject: `apply|${where(e)}|${e.stack}`, phase: 'down' };
		if (e.name === 'apply.succeeded')
			return { subject: `apply|${where(e)}|${e.stack}`, phase: 'up' };
	}
	return null;
}

const repeatKey = (e: FleetEvent) => `repeat|${where(e)}|${e.name}|${e.stack ?? ''}|${e.title}`;

const failingSeverity = (s: string) => s === 'warning' || s === 'error';

/**
 * Groups events, oldest first as the daemon sends them. The groups come back
 * newest first, by their newest event.
 */
export function groupEvents(events: readonly FleetEvent[]): EventGroup[] {
	const groups = new Map<string, EventGroup>();
	for (const e of events) {
		const pair = pairOf(e);
		const outage = pair ? groups.get('outage|' + pair.subject) : undefined;
		if (pair?.phase === 'down') {
			if (outage) {
				outage.open ??= e;
				outage.count++;
				outage.last = e;
				outage.failing = true;
			} else {
				groups.set('outage|' + pair.subject, {
					key: 'outage|' + pair.subject,
					kind: 'outage',
					first: e,
					last: e,
					count: 1,
					recovered: 0,
					open: e,
					failing: true
				});
			}
			continue;
		}
		if (pair?.phase === 'up' && outage?.open) {
			outage.lastDowntimeMs = Math.max(0, Date.parse(e.time) - Date.parse(outage.open.time)) || 0;
			outage.open = undefined;
			outage.recovered++;
			outage.count++;
			outage.last = e;
			outage.failing = false;
			continue;
		}
		// Anything else, a recovery without a down before it among them too.
		const key = repeatKey(e);
		const g = groups.get(key);
		if (g) {
			g.count++;
			g.last = e;
			g.failing = failingSeverity(e.severity) && !pair;
		} else {
			groups.set(key, {
				key,
				kind: 'repeat',
				first: e,
				last: e,
				count: 1,
				recovered: 0,
				failing: failingSeverity(e.severity) && !pair
			});
		}
	}
	return [...groups.values()].sort((a, b) => b.last.id - a.last.id);
}

/** A resolved outage: over, and nothing to act on. */
export function resolved(g: EventGroup): boolean {
	return g.kind === 'outage' && !g.open;
}

/**
 * Whether a group is unread: something new in it since the last visit
 * (events after seen), unless it is an outage that is over again.
 */
export function isUnread(g: EventGroup, seen: number): boolean {
	return g.last.id > seen && !resolved(g);
}

/** Unread groups: what is new since the last visit, each once. */
export function unreadGroups(events: readonly FleetEvent[], seen: number): number {
	return groupEvents(events).filter((g) => isUnread(g, seen)).length;
}

/** "45 s", "1 min", "3 h", "2 days". */
export function duration(ms: number): string {
	const s = Math.max(0, Math.round(ms / 1000));
	if (s < 60) return `${s} s`;
	if (s < 3600) return `${Math.floor(s / 60)} min`;
	if (s < 86400) return `${Math.floor(s / 3600)} h`;
	const d = Math.floor(s / 86400);
	return `${d} day${d === 1 ? '' : 's'}`;
}

/** The line a group shows as: its title, or what happened to an outage. */
export function groupTitle(g: EventGroup): string {
	if (g.kind === 'outage' && !g.open && g.recovered > 0) {
		const took = duration(g.lastDowntimeMs ?? 0);
		switch (outageOf(g)) {
			case 'monitor':
				return `${g.first.title} was down for ${took}`;
			case 'health':
				return `${g.first.subject} was unhealthy for ${took}`;
			case 'crash':
				// The recovery comes once it has run for a while, so this is until then.
				return `${g.first.subject} crashed, then recovered ${took} later`;
			case 'host':
				return `${g.first.subject} was unreachable for ${took}`;
			default:
				return `${g.first.stack} failed to apply, then applied ${took} later`;
		}
	}
	return (g.open ?? g.last).title;
}

/** What an open outage is, before its time: "down since", "failing since". */
export function openSince(g: EventGroup): string {
	switch (outageOf(g)) {
		case 'monitor':
			return 'down since';
		case 'health':
			return 'unhealthy since';
		case 'crash':
			return 'crashing since';
		case 'host':
			return 'unreachable since';
		default:
			return 'failing since';
	}
}

/** Repeats and earlier outages, in words, or '' for a single event. */
export function groupNote(g: EventGroup): string {
	if (g.kind === 'outage') {
		const times = (n: number) => `${n} time${n === 1 ? '' : 's'}`;
		const of = outageOf(g);
		if (g.open && g.recovered > 0)
			return {
				monitor: `down again; came back ${times(g.recovered)} before`,
				apply: `failing again; applied ${times(g.recovered)} before`,
				health: `unhealthy again; recovered ${times(g.recovered)} before`,
				crash: `crashing again; recovered ${times(g.recovered)} before`,
				host: `unreachable again; came back ${times(g.recovered)} before`
			}[of];
		if (!g.open && g.recovered > 1)
			return {
				monitor: `went down ${g.recovered} times`,
				apply: `failed ${g.recovered} times`,
				health: `unhealthy ${g.recovered} times`,
				crash: `crashed ${g.recovered} times`,
				host: `unreachable ${g.recovered} times`
			}[of];
		return '';
	}
	return g.count > 1 ? `seen ${g.count} times` : '';
}

/** More than this many events in one poll is a backlog. */
export const BACKLOG_COUNT = 5;
/** An event older than this, arriving now, is from a backlog. */
export const BACKLOG_AGE_MS = 5 * 60_000;

/**
 * Whether the events one poll brought in are a backlog (the daemon caught up
 * on a fleet after a while away) rather than something happening now.
 *
 * An event counts as old only when it is older than both now and the newest
 * event of the same poll: a host whose clock is off then doesn't make a
 * single event a backlog.
 */
export function isBacklog(fresh: readonly FleetEvent[], now = Date.now()): boolean {
	if (fresh.length > BACKLOG_COUNT) return true;
	const times = fresh.map((e) => Date.parse(e.time)).filter((t) => !Number.isNaN(t));
	const newest = Math.max(...times);
	return times.some((t) => now - t > BACKLOG_AGE_MS && newest - t > BACKLOG_AGE_MS);
}

/** One summary per fleet for a backlog: "vps: 58 events while you were away". */
export interface BacklogSummary {
	fleet: string;
	title: string;
	body: string;
}

export function backlogSummaries(fresh: readonly FleetEvent[]): BacklogSummary[] {
	const byFleet = new Map<string, FleetEvent[]>();
	for (const e of fresh) {
		const f = e.fleet ?? '';
		byFleet.set(f, [...(byFleet.get(f) ?? []), e]);
	}
	return [...byFleet].map(([fleet, events]) => {
		const failing = groupEvents(events).filter((g) => g.failing).length;
		const n = events.length;
		const what = `${n} event${n === 1 ? '' : 's'} while you were away`;
		const still = failing > 0 ? `, ${failing} still failing` : '';
		return {
			fleet,
			title: fleet ? `${fleet}: ${what}${still}` : `${what}${still}`,
			body: 'Open Notifications to see them.'
		};
	});
}
