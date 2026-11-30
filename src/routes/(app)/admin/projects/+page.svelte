<script lang="ts">
	import Stamp from '#lib/ui/Stamp.svelte';
	import { shipStamp } from '#lib/game/labels.js';
	import { et } from '#lib/ui/staff/format.js';
	import PageHead from '../_components/PageHead.svelte';
	import Panel from '../_components/Panel.svelte';
	import Table from '../_components/Table.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageHead title="Projects">
	Open one to edit it, let it ship without Kairos, reopen its ship or delete it.
</PageHead>

<Panel>
	<form method="GET" class="search" role="search" data-sveltekit-keepfocus>
		<label for="q" class="visually-hidden">Search projects</label>
		<input id="q" name="q" value={data.q} placeholder="Project, owner, @github or project id" />
		<button class="btn small">Search</button>
		{#if data.q}<a class="btn small ghost" href="?">Clear</a>{/if}
	</form>
	<p class="meta">
		{data.projects.length === 100
			? 'Showing the first 100.'
			: `${data.projects.length} ${data.projects.length === 1 ? 'project' : 'projects'}.`}
	</p>
	<Table small>
		<thead>
			<tr>
				<th>Project</th>
				<th>Owner</th>
				<th>Ship</th>
				<th>Kairos</th>
				<th>Updated</th>
			</tr>
		</thead>
		<tbody>
			{#each data.projects as p (p.id)}
				<tr>
					<td class="nowrap">
						<a href="/admin/projects/{p.id}">{p.name}</a> <span class="meta">#{p.id}</span>
					</td>
					<td><a href="/admin/users/{p.owner.id}">{p.owner.name}</a></td>
					<td>
						{#if p.ship}<Stamp {...shipStamp[p.ship.status]} />{:else}<span class="muted">
								Not shipped
							</span>{/if}
					</td>
					<td>
						{#if p.kairosExempt}<span class="chip warn">exception</span>
						{:else if p.kairosProjects.length}<span class="chip ok">
								{p.kairosProjects.length} picked
							</span>
						{:else}<span class="muted">None</span>{/if}
					</td>
					<td class="nowrap">{et(p.updatedAt).replace(' ET', '')}</td>
				</tr>
			{:else}
				<tr><td colspan="5" class="muted">Nothing matches "{data.q}".</td></tr>
			{/each}
		</tbody>
	</Table>
</Panel>

<style>
	.search {
		display: flex;
		gap: var(--s-2);
		align-items: center;
	}
	.search input {
		flex: 1;
		min-width: 0;
	}
	.meta {
		margin: var(--s-3) 0;
	}
</style>
