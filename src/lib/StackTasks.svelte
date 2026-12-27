<script lang="ts">
	import { onDestroy } from 'svelte';
	import {
		type Backend,
		type Job,
		type StackTask,
		ScopeError,
		fetchJob,
		fetchTasks,
		runTask
	} from '#lib/backend.ts';
	import Button from '#lib/ui/Button.svelte';
	import Spinner from '#lib/ui/Spinner.svelte';

	type Props = { backend: Backend; token: string; stack: string };
	let { backend, token, stack }: Props = $props();

	let tasks = $state<StackTask[]>([]);
	let error = $state('');
	let jobs = $state<Record<string, Job>>({});
	let open = $state<Record<string, boolean>>({});
	let left = false;
	onDestroy(() => (left = true));

	async function load() {
		try {
			tasks = await fetchTasks(backend, token, stack);
			error = '';
		} catch (e) {
			// A token without the edit scope doesn't see tasks: no section then.
			if (e instanceof ScopeError) tasks = [];
			else error = e instanceof Error ? e.message : String(e);
		}
	}

	$effect(() => {
		void load();
	});

	const at = (iso: string) => new Date(iso).toLocaleString();

	async function run(name: string) {
		error = '';
		let job: Job;
		try {
			job = await runTask(backend, token, stack, name);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
			return;
		}
		jobs[name] = job;
		open[name] = true;
		while (!left && job.state === 'running') {
			await new Promise((r) => setTimeout(r, 1500));
			try {
				job = await fetchJob(backend, token, job.id);
			} catch (e) {
				error = e instanceof Error ? e.message : String(e);
				return;
			}
			jobs[name] = job;
		}
		await load();
	}
</script>

{#if tasks.length > 0 || error}
	<section aria-labelledby="tasks-h">
		<h2 id="tasks-h">Scheduled tasks</h2>
		{#if error}<p class="error" role="alert">{error}</p>{/if}
		<ul>
			{#each tasks as t (t.name)}
				{@const job = jobs[t.name]}
				<li>
					<div class="row">
						<div>
							<strong>{t.name}</strong>
							<span class="muted">in {t.service}, {t.schedule}</span>
							<div><code>{t.command.join(' ')}</code></div>
							<div class="muted">
								{#if t.last}
									Last run {at(t.last.started)}:
									<span class:error={!t.last.ok}>
										{t.last.ok ? `ok in ${t.last.duration}` : `failed: ${t.last.error ?? ''}`}
									</span>
									({t.last.by}).
								{:else}
									Never ran.
								{/if}
								Next {at(t.next)}.
							</div>
						</div>
						<Button
							variant="ghost"
							busy={job?.state === 'running'}
							disabled={job?.state === 'running'}
							onclick={() => run(t.name)}
						>
							Run now
						</Button>
					</div>
					{#if job}
						<p role="status" class:error={job.state === 'failed'}>
							{#if job.state === 'running'}<Spinner
									label="Running…"
								/>{:else if job.state === 'succeeded'}Done.{:else}Failed:
								{job.error ?? 'see the output'}{/if}
						</p>
						{#if job.log}<pre>{job.log}</pre>{/if}
					{:else if t.last?.output}
						<details bind:open={open[t.name]}>
							<summary>Output of the last run</summary>
							<pre>{t.last.output}</pre>
						</details>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	ul {
		list-style: none;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	li {
		border: 1px solid var(--border);
		border-radius: 0.4rem;
		padding: 0.75rem;
	}
	.row {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
	}
	pre {
		overflow-x: auto;
		max-height: 16rem;
		padding: 0.75rem;
		border: 1px solid var(--border);
		border-radius: 0.4rem;
		background: var(--surface-2);
	}
	.muted {
		color: var(--muted);
	}
	.error {
		color: var(--err);
	}
</style>
