<script lang="ts">
	import { enhance } from '$app/forms';
	import Stamp from '#lib/ui/Stamp.svelte';
	import StaffFlash from '#lib/ui/staff/StaffFlash.svelte';
	import { hrs, et } from '#lib/ui/staff/format.js';
	import PageHead from '../_components/PageHead.svelte';
	import Panel from '../_components/Panel.svelte';
	import Stats from '../_components/Stats.svelte';
	import Table from '../_components/Table.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const tone = { waiting: 'warn', queued: 'info', sent: 'ok', error: 'bad' } as const;
	const shots = (v: unknown) =>
		Array.isArray(v) ? v.map((x: { url?: string }) => x?.url).filter((u) => !!u) : [];
	const tally = $derived({
		waiting: data.rows.filter((r) => r.o.state === 'waiting').length,
		queued: data.rows.filter((r) => r.o.state === 'queued').length,
		sent: data.rows.filter((r) => r.o.state === 'sent').length,
		error: data.rows.filter((r) => r.o.state === 'error').length
	});
</script>

<StaffFlash {form} />

<PageHead title="Airtable">
	Every approved ship, and every approved set of break-week fixes, lands here waiting. Nothing goes
	to Airtable until you send it. The timer sends queued ones every minute and failures stay here.
	Open a row to see every field it will send.
	{#snippet actions()}
		{#if tally.waiting}
			<form method="POST" action="?/queue" use:enhance>
				<button class="btn small">Send all {tally.waiting} waiting</button>
			</form>
		{/if}
		{#if tally.error}
			<form method="POST" action="?/retry" use:enhance>
				<button class="btn small">Retry all {tally.error} failed</button>
			</form>
		{/if}
		<form method="POST" action="?/send" use:enhance>
			<button class="btn small ghost" disabled={!tally.queued}>Send queued now</button>
		</form>
	{/snippet}
</PageHead>

{#if data.rows.length === 0}
	<Panel>
		<p class="muted">Nothing yet. Ships and fixes show up here once they're approved.</p>
	</Panel>
{:else}
	<Panel>
		<Stats
			items={[
				{ label: 'Waiting', value: tally.waiting },
				{ label: 'Queued', value: tally.queued },
				{ label: 'Sent', value: tally.sent },
				{ label: 'Failed', value: tally.error, tone: tally.error ? 'bad' : undefined }
			]}
		/>
		<Table small>
			<thead>
				<tr>
					<th>#</th><th>Project</th><th>Maker</th><th class="n">Hours</th><th>State</th><th>
						Error
					</th><th>Sent</th><th></th>
				</tr>
			</thead>
			<tbody>
				{#each data.rows as r (r.o.id)}
					<tr class:open-row={r.o.state !== 'sent'}>
						<td>{r.o.id}</td>
						<td>
							{#if r.fix}<span class="muted">Fixes for</span>{/if}
							{#if r.ship && r.project}
								<a href="/review/ships/{r.ship.id}">{r.project.name}</a>
							{:else if r.global}
								<a href={r.global.repoUrl}>{r.global.name}</a> <span class="muted">(global)</span>
							{/if}
							<span class="muted">R{r.round.number}</span>
						</td>
						<td><a href="/admin/users/{r.user.id}">{r.user.name}</a></td>
						<td class="n">{hrs(r.fix ? r.fix.approvedHours : r.ship?.approvedHours)}</td>
						<td>
							<Stamp text={r.o.state} tone={tone[r.o.state as keyof typeof tone] ?? 'plain'} />
						</td>
						<td class="err">{r.o.error ?? ''}</td>
						<td class="nowrap">{r.o.sentAt ? et(r.o.sentAt).replace(' ET', '') : '-'}</td>
						<td>
							{#if r.o.state === 'waiting'}
								<form method="POST" action="?/queue" use:enhance>
									<input type="hidden" name="id" value={r.o.id} />
									<button class="btn small">Send</button>
								</form>
							{:else if r.o.state === 'error'}
								<form method="POST" action="?/retry" use:enhance>
									<input type="hidden" name="id" value={r.o.id} />
									<button class="btn small ghost">Retry</button>
								</form>
							{/if}
						</td>
					</tr>
					{#if r.o.state !== 'sent'}
						<tr class="preview">
							<td colspan="8">
								{#if !r.preview}
									<span class="tag bad">
										The ship or target for this row is gone, so it can't be sent.
									</span>
								{:else}
									{#each r.preview.warnings as w (w)}<span class="tag warn">{w}</span>{/each}
									<details>
										<summary>
											What gets sent ({Object.keys(r.preview.fields).length} fields)
										</summary>
										<dl class="fields">
											{#each Object.entries(r.preview.fields) as [k, v] (k)}
												<dt>{k}</dt>
												<dd>
													{#if k === 'Screenshot'}
														{#each shots(v) as u (u)}<a href={u}><img src={u} alt="" /></a>{/each}
													{:else}
														{String(v)}
													{/if}
												</dd>
											{/each}
										</dl>
									</details>
								{/if}
							</td>
						</tr>
					{/if}
				{/each}
			</tbody>
		</Table>
	</Panel>
{/if}

<style>
	.open-row :global(td) {
		border-bottom: 0;
	}
	.preview td {
		padding-top: 0;
	}
	.preview .tag {
		margin: 0 var(--s-1) var(--s-1) 0;
	}
	.fields {
		display: grid;
		grid-template-columns: minmax(140px, 260px) 1fr;
		gap: var(--s-1) var(--s-3);
		margin: var(--s-2) 0;
	}
	.fields dt {
		color: var(--muted);
		font-family: var(--font-mono);
		overflow-wrap: anywhere;
	}
	.fields dd {
		margin: 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.fields img {
		max-height: 120px;
		max-width: 100%;
		margin-right: var(--s-2);
		border: 1px solid var(--line);
		border-radius: var(--r-1);
	}
	@media (max-width: 640px) {
		.fields {
			grid-template-columns: 1fr;
		}
	}
	.err {
		max-width: 340px;
		color: var(--bad-ink);
		font-family: var(--font-mono);
		overflow-wrap: anywhere;
	}
</style>
