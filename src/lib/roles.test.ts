import { describe, expect, it } from 'vitest';
import { fetchAuthStatus } from './login.ts';
import { allows } from './roles.ts';

describe('allows', () => {
	it('ranks the roles as the backend does', () => {
		const read = { role: 'read' as const, stacks: [] };
		const edit = { role: 'edit' as const, stacks: [] };
		expect(allows(read, 'read', 'wiki')).toBe(true);
		expect(allows(read, 'apply', 'wiki')).toBe(false);
		expect(allows(edit, 'apply', 'wiki')).toBe(true);
		expect(allows(edit, 'admin')).toBe(false);
	});

	it('limits to the stacks given, and nothing fleet-wide then', () => {
		const a = { role: 'apply' as const, stacks: ['wiki'] };
		expect(allows(a, 'apply', 'wiki')).toBe(true);
		expect(allows(a, 'apply', 'blog')).toBe(false);
		expect(allows(a, 'read')).toBe(false);
	});

	it('allows everything when the role is unknown', () => {
		expect(allows(undefined, 'admin')).toBe(true);
	});
});

describe('fetchAuthStatus access', () => {
	const backend = { id: 'b', url: 'https://nf.example.test' };
	const answer = (o: unknown) =>
		(async () => new Response(JSON.stringify(o), { status: 200 })) as unknown as typeof fetch;

	it('reads the role and stacks of a signed-in person', async () => {
		const s = await fetchAuthStatus(
			backend,
			answer({ signedIn: true, role: 'apply', stacks: ['wiki', 3] })
		);
		expect(s?.access).toEqual({ role: 'apply', stacks: ['wiki'] });
	});

	it('has none without a sign-in, or from a server before roles', async () => {
		expect((await fetchAuthStatus(backend, answer({ signedIn: false })))?.access).toBeUndefined();
		expect((await fetchAuthStatus(backend, answer({ signedIn: true })))?.access).toBeUndefined();
		expect(
			(await fetchAuthStatus(backend, answer({ signedIn: true, role: 'boss' })))?.access
		).toBeUndefined();
	});
});
