// SPDX-License-Identifier: AGPL-3.0-or-later
import { backends } from './backends.svelte.ts';
import { KEY, backendsIn, effective, unreadIn } from './fleet.ts';
import { local } from './local.svelte.ts';
import { attentionCount } from './problems.ts';
import { stacks } from './stacks.svelte.ts';
import { webEvents } from './web-events.svelte.ts';

function stored(): string {
	try {
		return localStorage.getItem(KEY) ?? '';
	} catch {
		return ''; // storage disabled: all fleets, and the pick lasts for this page
	}
}

/** The fleet the multi-backend pages show: one backend, or all. */
class Fleet {
	/** What the viewer picked, '' for all. It may name a backend not connected yet. */
	pick = $state(stored());
	/** The fleet in effect, '' for all. */
	current = $derived(effective(this.pick, backends.list));
	/** The backends the pages list. */
	visible = $derived(backendsIn(backends.list, this.current));

	/** The picker is only worth showing with two or more backends. */
	get choosable() {
		return backends.list.length > 1;
	}

	/**
	 * Unread daemon events in this fleet, grouped as the list shows them: the
	 * Notifications badge. Replayed repeats and outages that are over again
	 * don't add up.
	 */
	unread = $derived(
		unreadIn(local.events, local.seen, this.current) +
			// Backends reached directly (the web app), followed live.
			webEvents.unreadIn(this.visible.map((b) => b.id))
	);

	/** Stacks in this fleet with problems, of those loaded: the Stacks badge. */
	get attention() {
		let n = 0;
		for (const b of this.visible) {
			const st = stacks.byBackend[b.id];
			if (st?.state === 'ok') n += attentionCount(st.stacks);
		}
		return n;
	}

	set(id: string) {
		if (id === this.pick) return;
		this.pick = id;
		try {
			if (id) localStorage.setItem(KEY, id);
			else localStorage.removeItem(KEY);
		} catch {
			// not kept, still applied
		}
	}
}

export const fleet = new Fleet();
