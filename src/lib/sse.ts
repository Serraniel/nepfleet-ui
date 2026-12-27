// SPDX-License-Identifier: AGPL-3.0-or-later

/** One server-sent event: its id, type and data, as the stream gave them. */
export interface SSEMessage {
	id: string;
	event: string;
	data: string;
}

/**
 * Splits what a text/event-stream sent so far into whole events. What's left
 * over (an event still coming) goes back as rest, to prepend to the next
 * chunk. Comments (": still here") and fields it doesn't know are skipped.
 */
export function parseSSE(text: string): { messages: SSEMessage[]; rest: string } {
	const messages: SSEMessage[] = [];
	const blocks = text.replace(/\r\n?/g, '\n').split('\n\n');
	const rest = blocks.pop() ?? '';
	for (const block of blocks) {
		const m: SSEMessage = { id: '', event: 'message', data: '' };
		const data: string[] = [];
		for (const line of block.split('\n')) {
			if (line === '' || line.startsWith(':')) continue;
			const colon = line.indexOf(':');
			const field = colon < 0 ? line : line.slice(0, colon);
			let value = colon < 0 ? '' : line.slice(colon + 1);
			if (value.startsWith(' ')) value = value.slice(1);
			if (field === 'id') m.id = value;
			else if (field === 'event') m.event = value;
			else if (field === 'data') data.push(value);
		}
		if (data.length === 0) continue;
		m.data = data.join('\n');
		messages.push(m);
	}
	return { messages, rest };
}
