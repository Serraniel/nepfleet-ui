<script lang="ts">
	import { fleet } from '#lib/fleet.svelte.ts';
	import type { FleetEvent } from '#lib/notifications.ts';
	import { tokens } from '#lib/stacks.svelte.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Spinner from '#lib/ui/Spinner.svelte';
	import { webEvents } from '#lib/web-events.svelte.ts';

	type Row = FleetEvent & { backend: string; label: string };

	// Followed live for every backend with a token (see the layout), shown for
	// the picked fleet: switching needs no wait.
	const connected = $derived(fleet.visible.filter((b) => tokens.byBackend[b.id]));
	const loading = $derived(connected.some((b) => !webEvents.byBackend[b.id]));
	const rows = $derived(
		connected
			.flatMap((b): Row[] => {
				const label = b.label ?? new URL(b.url).host;
				return (webEvents.byBackend[b.id]?.events ?? []).map((e) => ({
					...e,
					backend: b.id,
					label
				}));
			})
			.sort((a, b) => b.time.localeCompare(a.time))
	);
	const shown = $derived(rows.slice(0, 300));
	const shownErrors = $derived(
		connected.flatMap((b) => {
			const error = webEvents.byBackend[b.id]?.error;
			return error ? [{ backend: b.id, text: `${b.label ?? new URL(b.url).host}: ${error}` }] : [];
		})
	);
	// What's on screen counts as seen, also what arrives while it is.
	$effect(() => {
		void rows.length;
		webEvents.markSeen(connected.map((b) => b.id));
	});

	const date = (iso: string) =>
		new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
</script>

{#if connected.length === 0}
	<EmptyState title="Not connected">
		Add a backend with a token on the <a href="/stacks">Stacks</a> page, or connect the control
		daemon on the <a href="/fleets">Fleets</a> page.
	</EmptyState>
{:else}
	<div class="row">
		<p class="muted">
			From each backend you have a token for, newest first. New ones arrive as they happen.
		</p>
		{#if loading}<Spinner label="Loading…" />{/if}
	</div>
	{#each shownErrors as e (e.backend)}<p class="error" role="alert">{e.text}</p>{/each}
	{#if shown.length === 0 && !loading}
		<EmptyState title="Nothing yet">New events show up here.</EmptyState>
	{:else}
		<ul class="events">
			{#each shown as e (e.backend + '/' + e.id)}
				<li>
					<span class="sev {e.severity}">{e.severity}</span>
					<div class="body">
						<strong>
							{#if e.stack}<a
									href="/stacks/{encodeURIComponent(e.backend)}/{encodeURIComponent(e.stack)}"
								>
									{e.title}
								</a>{:else}{e.title}{/if}
						</strong>
						<span class="muted">
							{[e.label, e.stack].filter(Boolean).join(' / ')} ·
							<time datetime={e.time}>{date(e.time)}</time>
						</span>
						{#if e.message}
							<details>
								<summary>Details</summary>
								<pre>{e.message}</pre>
							</details>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}
{/if}

<style>
	.row {
		display: flex;
		gap: 1rem;
		align-items: center;
		justify-content: space-between;
	}
	.events {
		list-style: none;
		padding: 0;
	}
	.events li {
		display: flex;
		gap: 0.75rem;
		padding: 0.5rem 0;
		border-top: 1px solid var(--border);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 0;
	}
	.sev {
		font-size: 0.8em;
		min-width: 4.5em;
	}
	.sev.error {
		color: var(--err);
		font-weight: 600;
	}
	pre {
		white-space: pre-wrap;
	}
	.muted {
		color: var(--muted);
	}
	.error {
		color: var(--err);
	}
</style>
