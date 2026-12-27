<script lang="ts">
	import Spinner from '#lib/ui/Spinner.svelte';
	import {
		type Backend,
		type UserInfo,
		type UserRole,
		USER_ROLES,
		VerifyFirstError,
		fetchUsers,
		removeAccess,
		setUserRole
	} from '#lib/backend.ts';
	import { verifyIdentity } from '#lib/login.ts';
	import Button from '#lib/ui/Button.svelte';

	type Props = { backend: Backend; token: string };
	let { backend, token }: Props = $props();

	let users = $state<UserInfo[] | null | undefined>(undefined);
	let error = $state('');
	let busy = $state(false);

	async function load() {
		try {
			users = await fetchUsers(backend, token);
			resetPicks(users);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}

	$effect(() => {
		void load();
	});

	/** Per person: the role and stacks being picked, before Save. */
	let picked = $state<Record<string, { role: UserRole; stacks: string }>>({});
	// What each person has, as the starting pick: set when loaded, never while rendering.
	function resetPicks(list: UserInfo[] | null) {
		picked = Object.fromEntries(
			(list ?? []).map((u) => [
				u.name,
				{ role: u.role ?? 'admin', stacks: (u.stacks ?? []).join(', ') }
			])
		);
	}
	const stacksOf = (s: string) =>
		s
			.split(',')
			.map((x) => x.trim())
			.filter(Boolean);
	const changed = (u: UserInfo) => {
		const p = picked[u.name];
		return (
			!!p && (p.role !== u.role || stacksOf(p.stacks).join(',') !== (u.stacks ?? []).join(','))
		);
	};

	async function saveRole(u: UserInfo) {
		const p = picked[u.name];
		if (!p) return;
		if (p.role === 'admin' && stacksOf(p.stacks).length) {
			error = 'An admin covers the whole fleet: leave the stacks empty.';
			return;
		}
		// Loading again afterwards resets the picks to what the server now has.
		await withVerify(() => setUserRole(backend, token, u.name, p.role, stacksOf(p.stacks)));
	}

	async function remove(user: string, passkey: string | null) {
		await withVerify(() => removeAccess(backend, token, user, passkey));
	}

	async function withVerify(send: () => Promise<void>) {
		busy = true;
		error = '';
		try {
			try {
				await send();
			} catch (e) {
				if (!(e instanceof VerifyFirstError)) throw e;
				await verifyIdentity(backend);
				await send();
			}
			await load();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<h3>People</h3>
{#if users === undefined && !error}
	<p><Spinner label="Loading…" /></p>
{:else if users === null}
	<p class="muted">No accounts on this backend: it signs in with tokens only.</p>
{:else if users}
	<ul class="people">
		{#each users as u (u.name)}
			{@const p = u.role ? picked[u.name] : undefined}
			<li>
				<div class="who">
					<strong>{u.name}</strong>
					<span class="muted">
						{u.external
							? 'through the identity provider'
							: `${u.passkeys.length} passkey(s)`}{u.codes ? ', sign-in codes on' : ''}
					</span>
					<Button variant="danger" disabled={busy} onclick={() => remove(u.name, null)}>
						Remove person
					</Button>
				</div>
				{#if p}
					<div class="role">
						<label>
							Role
							<select bind:value={p.role} disabled={busy}>
								{#each USER_ROLES as r (r.value)}
									<option value={r.value}>{r.value}: {r.what}</option>
								{/each}
							</select>
						</label>
						{#if p.role !== 'admin'}
							<label>
								Stacks
								<input
									bind:value={p.stacks}
									placeholder="all (or web, db)"
									autocomplete="off"
									disabled={busy}
								/>
							</label>
						{/if}
						{#if changed(u)}
							<Button variant="primary" disabled={busy} onclick={() => saveRole(u)}>
								Save role
							</Button>
						{/if}
					</div>
				{/if}
				{#if u.passkeys.length}
					<ul class="keys">
						{#each u.passkeys as p (p.id)}
							<li>
								<code>{p.name}</code>
								<span class="muted">
									{p.synced ? 'synced' : 'security key or phone'}, used {p.uses} time(s)
								</span>
								{#if p.locked}<strong class="error">Locked: may have been copied</strong>{/if}
								<Button variant="ghost" disabled={busy} onclick={() => remove(u.name, p.id)}>
									Remove passkey
								</Button>
							</li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
{#if error}<p class="error" role="alert">{error}</p>{/if}

<style>
	.people,
	.keys {
		list-style: none;
		padding: 0;
	}
	.keys {
		padding-left: 1rem;
	}
	.who,
	.role,
	.keys li {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
		padding: 0.2rem 0;
	}
	.muted {
		color: var(--muted);
	}
	.error {
		color: var(--err);
	}
</style>
