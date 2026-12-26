import { describe, expect, it } from 'vitest';
import type { FleetEvent } from './notifications.ts';
import { updateStatus, updateWord } from './update-status.ts';

let id = 0;
const ev = (name: string, stack = 'web'): FleetEvent => ({
	id: ++id,
	time: `2026-12-27T00:0${id % 10}:00Z`,
	name,
	severity: 'info',
	stack,
	title: name
});

describe('updateStatus', () => {
	it('is empty without update events for the stack', () => {
		expect(updateStatus([ev('apply.failed'), ev('update.applied', 'other')], 'web')).toEqual({});
	});
	it('takes the newest update event', () => {
		const applied = ev('update.applied');
		expect(updateStatus([ev('update.available'), applied], 'web')).toEqual({ update: applied });
	});
	it('says how a started update went', () => {
		const available = ev('update.available');
		const back = ev('apply.rolled_back');
		expect(updateStatus([available, back], 'web')).toEqual({ update: available, outcome: back });
	});
	it('ignores an apply before the update, and after an applied one', () => {
		const failed = ev('apply.failed');
		const waiting = ev('update.waiting');
		expect(updateStatus([failed, waiting], 'web')).toEqual({ update: waiting });
		const applied = ev('update.applied');
		expect(updateStatus([applied, ev('apply.failed')], 'web')).toEqual({ update: applied });
	});
	it('names the kinds', () => {
		expect(updateWord(ev('update.waiting'))).toBe('Waiting');
		expect(updateWord(ev('apply.rolled_back'))).toBe('Rolled back');
	});
});
