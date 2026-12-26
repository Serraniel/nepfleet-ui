// SPDX-License-Identifier: AGPL-3.0-or-later
import type { FleetEvent } from './notifications.ts';

/**
 * How a stack's automatic image updates went, from the backend's events:
 * the newest update.* event (available, waiting, applied), and a failed or
 * rolled back apply after it, which is how that update went. Nothing when
 * the events have none for the stack.
 */
export interface UpdateStatus {
	update?: FleetEvent;
	outcome?: FleetEvent;
}

const outcomes = new Set(['apply.failed', 'apply.rolled_back']);

export function updateStatus(events: readonly FleetEvent[], stack: string): UpdateStatus {
	const own = events.filter((e) => e.stack === stack);
	const update = own.findLast((e) => e.name.startsWith('update.'));
	if (!update) return {};
	const after = own.slice(own.indexOf(update) + 1);
	// An applied update ran healthy; an outcome only follows one that started.
	const outcome =
		update.name === 'update.applied' ? undefined : after.findLast((e) => outcomes.has(e.name));
	return outcome ? { update, outcome } : { update };
}

/** The words for an event's kind on the stack page. */
export function updateWord(e: FleetEvent): string {
	switch (e.name) {
		case 'update.applied':
			return 'Updated';
		case 'update.waiting':
			return 'Waiting';
		case 'update.available':
			return 'Available';
		case 'apply.rolled_back':
			return 'Rolled back';
		case 'apply.failed':
			return 'Failed';
	}
	return e.name;
}
