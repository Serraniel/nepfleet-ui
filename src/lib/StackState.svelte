<script lang="ts">
	import type { StackVerify } from '#lib/backend.ts';
	import Button from '#lib/ui/Button.svelte';
	import Spinner from '#lib/ui/Spinner.svelte';

	/** waiting: something else comes first, e.g. an apply. The comparison as the page loaded it; the page also needs it after an apply. */
	export type VerifyLoad =
		| { state: 'waiting' }
		| { state: 'loading' }
		| { state: 'ok'; value: StackVerify | null }
		| { state: 'error'; error: string };

	type Props = { load: VerifyLoad; onCheck: () => void };
	let { load, onCheck }: Props = $props();

	const v = $derived(load.state === 'ok' ? load.value : null);
	const never = $derived(
		v?.findings.length === 1 && v.findings[0]?.kind === 'missing' && !v.findings[0].service
	);
	const time = (iso: string) => new Date(iso).toLocaleTimeString();
</script>

<section aria-labelledby="actual-h">
	<div class="row">
		<h2 id="actual-h">What runs</h2>
		<Button
			variant="ghost"
			onclick={onCheck}
			busy={load.state === 'loading'}
			disabled={load.state === 'waiting'}
		>
			Check again
		</Button>
	</div>
	{#if load.state === 'waiting' || load.state === 'loading'}
		<p><Spinner label="Comparing what runs with the fleet repository…" /></p>
	{:else if load.state === 'error'}
		<p class="error" role="alert">Couldn't compare it: {load.error}</p>
	{:else if v === null}
		<p class="muted">
			This backend's NepFleet is too old to compare what runs with the repository from here. Update
			it, or run <code>nepfleet verify</code> there.
		</p>
	{:else}
		<p role="status">
			{#if v.clean}
				<span class="badge ok">In sync</span> Docker runs it as the fleet repository says.
			{:else if never}
				<span class="badge warn">Not running</span> The repository has it, Docker doesn't.
			{:else if v.findings.length}
				<span class="badge fail">Drifted</span> What runs differs from the fleet repository:
			{:else}
				<span class="badge warn">Not fully checked</span> Docker runs it as the fleet repository says,
				but not everything could be asked:
			{/if}
		</p>
		{#if v.findings.length && !never}
			<ul aria-label="Differences">
				{#each v.findings as f, i (i)}
					<li>
						<span class="kind">{f.kind}</span>
						{#if f.service}<strong>{f.service}</strong>:{/if}
						{f.detail}
					</li>
				{/each}
			</ul>
		{/if}
		{#if v.unchecked?.length}
			<ul aria-label="Not checked">
				{#each v.unchecked as u, i (i)}<li>{u}</li>{/each}
			</ul>
		{/if}
		<p class="muted small">
			Checked at <time datetime={v.checkedAt}>{time(v.checkedAt)}</time>{#if v.commit}
				against commit <code>{v.commit.slice(0, 7)}</code>{v.dirty
					? ' with uncommitted changes'
					: ''}{/if}.
		</p>
	{/if}
</section>

<style>
	section {
		margin: 1.5rem 0;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.85rem;
	}
	.error {
		color: var(--err);
	}
	.kind {
		color: var(--muted);
	}
	li {
		overflow-wrap: anywhere;
	}
	.badge {
		display: inline-block;
		padding: 0 0.4rem;
		border-radius: 0.3rem;
		font-size: 0.85rem;
		border: 1px solid var(--border);
	}
	.badge.ok {
		color: var(--ok);
	}
	.badge.warn {
		color: var(--warn);
	}
	.badge.fail {
		color: var(--err);
	}
</style>
