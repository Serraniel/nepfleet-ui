import { describe, expect, it } from 'vitest';
import {
	ExecOffError,
	ScopeError,
	VerifyFirstError,
	execInContainer,
	splitCommand
} from './backend.ts';

const backend = { id: 'b', name: 'b', url: 'http://nf' };

describe('splitCommand', () => {
	it('splits words and keeps quoted parts whole, without a shell', () => {
		expect(splitCommand('ls -la /data')).toEqual(['ls', '-la', '/data']);
		expect(splitCommand(`sh -c "ps aux | grep 'x y'"`)).toEqual([
			'sh',
			'-c',
			"ps aux | grep 'x y'"
		]);
		expect(splitCommand(`echo '' a\\ b "q\\"t"`)).toEqual(['echo', '', 'a b', 'q"t']);
		expect(splitCommand('echo $HOME *')).toEqual(['echo', '$HOME', '*']);
		expect(splitCommand('  ')).toEqual([]);
	});
	it('refuses an open quote', () => {
		expect(splitCommand(`echo "x`)).toBeNull();
		expect(splitCommand(`echo 'x`)).toBeNull();
	});
});

describe('execInContainer', () => {
	const answer =
		(status: number, body: string): typeof fetch =>
		async () =>
			new Response(body, { status });

	it('sends the command and returns the result', async () => {
		let sent: { url: string; body: unknown } | null = null;
		const f: typeof fetch = async (url, init) => {
			sent = { url: String(url), body: JSON.parse(String(init?.body)) };
			return new Response(JSON.stringify({ exitCode: 2, output: 'no', timedOut: false }), {
				status: 200
			});
		};
		const r = await execInContainer(backend, 't', 'web', 'web-app-1', ['ls', '/x'], 30, f);
		expect(r).toEqual({ exitCode: 2, output: 'no', timedOut: false });
		expect(sent!.url).toBe('http://nf/api/v1/stacks/web/containers/web-app-1/exec');
		expect(sent!.body).toEqual({ command: ['ls', '/x'], timeout: 30 });
	});
	it('tells off, verify first and scope apart', async () => {
		await expect(
			execInContainer(
				backend,
				't',
				'web',
				'c',
				['id'],
				30,
				answer(
					403,
					'running commands in containers is off on this server: start serve with --allow-exec\n'
				)
			)
		).rejects.toBeInstanceOf(ExecOffError);
		await expect(
			execInContainer(
				backend,
				't',
				'web',
				'c',
				['id'],
				30,
				answer(403, '{"verify":true,"message":"x"}')
			)
		).rejects.toBeInstanceOf(VerifyFirstError);
		await expect(
			execInContainer(backend, 't', 'web', 'c', ['id'], 30, answer(403, 'forbidden'))
		).rejects.toBeInstanceOf(ScopeError);
	});
	it('refuses an odd answer', async () => {
		await expect(
			execInContainer(backend, 't', 'web', 'c', ['id'], 30, answer(200, '{"output":"x"}'))
		).rejects.toThrow('Unexpected response');
	});
});
