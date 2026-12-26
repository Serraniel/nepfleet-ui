<script lang="ts">
	import { type Backend, giveIngressIPv6 } from '#lib/backend.ts';
	import Button from '#lib/ui/Button.svelte';

	// ondone runs once the backend had time for the fix: check the host again.
	type Props = { backend: Backend; token: string; ondone: () => void };
	let { backend, token, ondone }: Props = $props();

	// Two steps, as it takes the sites away: ask, then confirm.
	let asking = $state(false);
	let busy = $state(false);
	let started = $state(false);
	let error = $state('');

	async function start() {
		busy = true;
		error = '';
		try {
			await giveIngressIPv6(backend, token);
			started = true;
			asking = false;
			// The fix starts a second after the answer and takes a few seconds;
			// Caddy then looks up its IPv6 address.
			setTimeout(ondone, 20000);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			busy = false;
		}
	}
</script>

<div class="ipv6-fix">
	{#if started}
		<p role="status">
			The network is being recreated with IPv6; the check runs again in a moment. Caddy then creates
			the sites' AAAA records within about five minutes, if it keeps their DNS records.
		</p>
	{:else if asking}
		<p>
			This recreates the ingress network: its containers are disconnected and connected again, and
			Caddy restarts. The sites are away for a few seconds.
		</p>
		<div class="row">
			<Button onclick={start} {busy}>Recreate it now</Button>
			<Button onclick={() => (asking = false)} disabled={busy}>Cancel</Button>
		</div>
	{:else}
		<Button onclick={() => (asking = true)}>Give the network IPv6…</Button>
	{/if}
	{#if error}<p class="error" role="alert">{error}</p>{/if}
</div>

<style>
	.ipv6-fix p {
		margin: 0.25rem 0;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.error {
		color: var(--err);
	}
</style>
