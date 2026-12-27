// SPDX-License-Identifier: AGPL-3.0-or-later
import { type Backend, fetchEvents, followEvents } from './backend.ts';
import type { FleetEvent } from './notifications.ts';

/** How many of a backend's newest events are kept here. */
const KEEP = 200;
const SEEN_PREFIX = 'nepfleet-seen-';

type Followed = { events: FleetEvent[]; seen: number; error: string };

function storedSeen(id: string): number | null {
	try {
		const v = localStorage.getItem(SEEN_PREFIX + id);
		return v === null ? null : Number(v) || 0;
	} catch {
		return null;
	}
}

function storeSeen(id: string, seen: number) {
	try {
		localStorage.setItem(SEEN_PREFIX + id, String(seen));
	} catch {
		// not kept: counted again on the next visit
	}
}

/**
 * The events of backends reached directly with a token or a sign-in, live:
 * the Notifications badge for the web app, where no control daemon gathers
 * them. Backends through the daemon (local:…) come with its events instead.
 */
class WebEvents {
	byBackend = $state<Record<string, Followed>>({});
	#running = new Map<string, { token: string; stop: AbortController }>();

	/** Follows each backend that has a token, and stops for the others. */
	sync(list: Backend[], tokens: Record<string, string>) {
		const want = new Map(
			list.filter((b) => !b.local && tokens[b.id]).map((b) => [b.id, b] as const)
		);
		for (const [id, run] of this.#running) {
			if (want.get(id) && tokens[id] === run.token) continue;
			run.stop.abort();
			this.#running.delete(id);
			if (!want.has(id)) delete this.byBackend[id];
		}
		for (const [id, b] of want) {
			const token = tokens[id];
			if (!token || this.#running.has(id)) continue;
			const stop = new AbortController();
			this.#running.set(id, { token, stop });
			void this.#follow(b, token, stop.signal);
		}
	}

	async #follow(b: Backend, token: string, signal: AbortSignal) {
		let events: FleetEvent[];
		try {
			events = await fetchEvents(b, token, KEEP);
		} catch (e) {
			if (signal.aborted) return;
			// An older backend, or a token without the read scope: no badge.
			this.byBackend[b.id] = {
				events: [],
				seen: 0,
				error: e instanceof Error ? e.message : String(e)
			};
			return;
		}
		if (signal.aborted) return;
		const newest = events.at(-1)?.id ?? 0;
		// The first time, what happened before counts as seen.
		const seen = storedSeen(b.id) ?? newest;
		if (storedSeen(b.id) === null) storeSeen(b.id, seen);
		this.byBackend[b.id] = { events, seen, error: '' };
		await followEvents(
			b,
			token,
			newest,
			(e) => {
				const f = this.byBackend[b.id];
				if (!f || f.events.some((x) => x.id === e.id)) return;
				f.events = [...f.events, e].slice(-KEEP);
			},
			signal,
			(why) => {
				const f = this.byBackend[b.id];
				if (f) f.error = why;
			}
		);
	}

	/** Unread events of these backends: newer than the last one seen there. */
	unreadIn(ids: string[]): number {
		let n = 0;
		for (const id of ids) {
			const f = this.byBackend[id];
			if (f) n += f.events.filter((e) => e.id > f.seen).length;
		}
		return n;
	}

	/** Marks these backends' events as seen, here and for the next visit. */
	markSeen(ids: string[]) {
		for (const id of ids) {
			const f = this.byBackend[id];
			const newest = f?.events.at(-1)?.id;
			if (!f || newest === undefined || newest <= f.seen) continue;
			f.seen = newest;
			storeSeen(id, newest);
		}
	}
}

export const webEvents = new WebEvents();
