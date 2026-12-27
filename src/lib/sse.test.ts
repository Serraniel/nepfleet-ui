import { describe, expect, it } from 'vitest';
import { followEvents } from './backend.ts';
import { parseSSE } from './sse.ts';

describe('parseSSE', () => {
	it('splits whole events and keeps what is still coming', () => {
		const { messages, rest } = parseSSE(
			': connected\n\nid: 4\nevent: event\ndata: {"id":4}\n\n: still here\n\nid: 5\nevent: ev'
		);
		expect(messages).toEqual([{ id: '4', event: 'event', data: '{"id":4}' }]);
		expect(rest).toBe('id: 5\nevent: ev');
		const next = parseSSE(rest + 'ent\ndata: {"id":5}\n\n');
		expect(next.messages).toEqual([{ id: '5', event: 'event', data: '{"id":5}' }]);
		expect(next.rest).toBe('');
	});

	it('joins data lines, takes CRLF, and defaults the type', () => {
		const { messages } = parseSSE('data: a\r\ndata:b\r\n\r\n');
		expect(messages).toEqual([{ id: '', event: 'message', data: 'a\nb' }]);
	});
});

function streamOf(chunks: string[]): Response {
	const body = new ReadableStream<Uint8Array>({
		start(c) {
			for (const s of chunks) c.enqueue(new TextEncoder().encode(s));
			c.close();
		}
	});
	return new Response(body, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

const ev = (id: number) =>
	`id: ${id}\nevent: event\ndata: ${JSON.stringify({ id, title: `t${id}`, severity: 'info', time: '2026-12-27T00:00:00Z' })}\n\n`;

describe('followEvents', () => {
	const backend = { id: 'b', url: 'https://nf.example.test' };

	it('passes events on, and reconnects after the last one', async () => {
		const urls: string[] = [];
		const got: number[] = [];
		const stop = new AbortController();
		const fetcher = (async (url: string, init: RequestInit) => {
			urls.push(url);
			expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
			if (urls.length === 1)
				return streamOf([': connected\n\n', ev(3).slice(0, 10), ev(3).slice(10), ev(4)]);
			stop.abort();
			return streamOf([]);
		}) as typeof fetch;
		await followEvents(
			backend,
			'tok',
			2,
			(e) => got.push(e.id),
			stop.signal,
			undefined,
			fetcher,
			0
		);
		expect(got).toEqual([3, 4]);
		expect(urls).toEqual([
			'https://nf.example.test/api/v1/events/stream?after=2',
			'https://nf.example.test/api/v1/events/stream?after=4'
		]);
	});

	it('stops on a refused token, and says why', async () => {
		let why = '';
		const fetcher = (async () => new Response('no', { status: 401 })) as typeof fetch;
		await followEvents(
			backend,
			'tok',
			0,
			() => {},
			new AbortController().signal,
			(w) => (why = w),
			fetcher,
			0
		);
		expect(why).toMatch(/refused/);
	});

	it('tries again after an error', async () => {
		let calls = 0;
		const stop = new AbortController();
		const fetcher = (async () => {
			calls++;
			if (calls === 1) throw new TypeError('offline');
			stop.abort();
			return streamOf([]);
		}) as typeof fetch;
		await followEvents(backend, 'tok', 0, () => {}, stop.signal, undefined, fetcher, 0);
		expect(calls).toBe(2);
	});
});
