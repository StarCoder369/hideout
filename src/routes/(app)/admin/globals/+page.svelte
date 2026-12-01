<script lang="ts">
	import { enhance } from '$app/forms';
	import StaffFlash from '#lib/ui/staff/StaffFlash.svelte';
	import { keep } from '#lib/ui/staff/forms.js';
	import PageHead from '../_components/PageHead.svelte';
	import Panel from '../_components/Panel.svelte';
	import Split from '../_components/Split.svelte';
	import Table from '../_components/Table.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const g = $derived(data.editing);
</script>

<StaffFlash {form} />

<PageHead title="Global targets">
	Repos raccoons picked as global targets. Any non-archived Hack Club repo or any repo with enough
	stars (globalMinStars) can be picked. Add one here to open a repo that doesn't meet that, or turn
	one off to block it. People already on a blocked repo keep going.
</PageHead>

<Split sticky asideFirst>
	<Panel>
		<Table small>
			<thead>
				<tr>
					<th>Target</th>
					<th class="n">Raccoons</th>
					<th class="n">Fixes</th>
					<th class="n">Counted</th>
				</tr>
			</thead>
			<tbody>
				{#each data.globals as row (row.id)}
					<tr class:dim={!row.active} class:editing={g?.id === row.id}>
						<td class="item">
							<a href="?edit={row.id}" data-sveltekit-noscroll><strong>{row.name}</strong></a>
							{#if !row.active}<span class="chip">off</span>{/if}
							<a class="meta" href={row.repoUrl} target="_blank" rel="noreferrer">
								{row.repoUrl.replace('https://github.com/', '')}
							</a>
						</td>
						<td class="n">{row.raccoons}</td>
						<td class="n">{row.fixes}</td>
						<td class="n">{row.counted}</td>
					</tr>
				{:else}
					<tr><td colspan="4" class="muted">No global targets yet. Add the first one.</td></tr>
				{/each}
			</tbody>
		</Table>
	</Panel>

	{#snippet aside()}
		{#key g?.id}
			<Panel title={g ? `Edit ${g.name}` : 'New global target'}>
				{#snippet actions()}
					{#if g}<a class="btn small ghost" href="?" data-sveltekit-noscroll>New target</a>{/if}
				{/snippet}
				<form method="POST" action="?/save" use:enhance={g ? keep : undefined}>
					{#if g}<input type="hidden" name="id" value={g.id} />{/if}
					<div class="field">
						<label for="name">Name</label>
						<input id="name" name="name" value={g?.name ?? ''} required maxlength="80" />
					</div>
					<div class="field">
						<label for="repo">Repository <span class="hint">public GitHub repo</span></label>
						<input
							id="repo"
							name="repoUrl"
							type="url"
							value={g?.repoUrl ?? ''}
							required
							placeholder="https://github.com/hackclub/hideout"
						/>
					</div>
					<div class="field">
						<label for="demo">Demo link <span class="hint">optional</span></label>
						<input id="demo" name="demoUrl" type="url" value={g?.demoUrl ?? ''} />
					</div>
					<div class="field">
						<label for="description">
							Description <span class="hint">What it is, shown on the card.</span>
						</label>
						<textarea id="description" name="description" maxlength="500"
							>{g?.description ?? ''}</textarea
						>
					</div>
					<div class="field">
						<label class="check">
							<input type="checkbox" name="active" checked={g ? g.active : true} /> Open to raccoons
						</label>
					</div>
					<div class="field">
						<button class="btn small">{g ? 'Save' : 'Add target'}</button>
					</div>
				</form>
			</Panel>
		{/key}
	{/snippet}
</Split>

<style>
	.item {
		min-width: 200px;
	}
	.item .meta {
		display: block;
	}
	tr.editing td {
		background: var(--well);
	}
</style>
