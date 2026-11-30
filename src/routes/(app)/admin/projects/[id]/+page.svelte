<script lang="ts">
	import { enhance } from '$app/forms';
	import Stamp from '#lib/ui/Stamp.svelte';
	import StaffFlash from '#lib/ui/staff/StaffFlash.svelte';
	import { shipStamp } from '#lib/game/labels.js';
	import { keep } from '#lib/ui/staff/forms.js';
	import { hrs, et } from '#lib/ui/staff/format.js';
	import Facts from '../../_components/Facts.svelte';
	import Fields from '../../_components/Fields.svelte';
	import PageHead from '../../_components/PageHead.svelte';
	import Panel from '../../_components/Panel.svelte';
	import Split from '../../_components/Split.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const p = $derived(data.project);
	const ship = $derived(data.ship);
	const reopenable = $derived(
		ship &&
			(ship.status === 'pending' || ship.status === 'rejected') &&
			data.round?.status !== 'closed'
	);
</script>

<StaffFlash {form} />

<PageHead title={p.name} back={{ href: '/admin/projects', label: 'Projects' }}>
	#{p.id} · by <a href="/admin/users/{data.owner.id}">{data.owner.name}</a>
	{#if data.owner.githubLogin}· <span class="mono">@{data.owner.githubLogin}</span>{/if}
	{#if data.owner.slackId}· Slack <span class="mono">{data.owner.slackId}</span>{/if}
	{#snippet actions()}
		{#if p.kairosExemptNote}<span class="chip warn">Kairos exception</span>{/if}
		{#if ship}<Stamp {...shipStamp[ship.status]} />{:else}<span class="chip">Not shipped</span>{/if}
	{/snippet}
</PageHead>

<Split>
	<Panel
		title="Project"
		note={ship
			? 'Already shipped. Reviewers see the name, description and update text from here, but the repo, demo, screenshots and hours stay as they were when it shipped.'
			: undefined}
	>
		<form method="POST" action="?/edit" enctype="multipart/form-data" use:enhance={keep}>
			<Fields min="240px">
				<div class="field">
					<label for="name">Name</label>
					<input id="name" name="name" value={p.name} required maxlength="60" />
				</div>
				<div class="field">
					<label for="repoUrl">Repo</label>
					<input id="repoUrl" name="repoUrl" value={p.repoUrl ?? ''} type="url" />
				</div>
				<div class="field">
					<label for="demoUrl">Demo</label>
					<input id="demoUrl" name="demoUrl" value={p.demoUrl ?? ''} type="url" />
				</div>
			</Fields>
			<div class="field">
				<label for="description">Description</label>
				<textarea id="description" name="description" maxlength="1000" value={p.description}
				></textarea>
			</div>
			<div class="field">
				<label for="updateDescription">
					What's new <span class="hint">
						Only for updates to older projects. Empty means it isn't one.
					</span>
				</label>
				<textarea
					id="updateDescription"
					name="updateDescription"
					maxlength="1000"
					value={p.updateDescription ?? ''}></textarea>
			</div>
			<Fields min="240px">
				<div class="field">
					<label for="hackatime">Hackatime projects <span class="hint">One per line</span></label>
					<textarea
						id="hackatime"
						name="hackatime"
						class="mono"
						value={p.hackatimeProjects.join('\n')}></textarea>
				</div>
				<div class="field">
					<label for="kairos">Kairos projects <span class="hint">One per line</span></label>
					<textarea id="kairos" name="kairos" class="mono" value={p.kairosProjects.join('\n')}
					></textarea>
				</div>
			</Fields>
			<Fields min="240px">
				{#each [0, 1] as i (i)}
					<div class="field">
						<label for="screenshot{i + 1}">
							Screenshot {i + 1}
							<span class="hint">{p.screenshots[i] ? 'Upload to replace' : 'None yet'}</span>
						</label>
						{#if p.screenshots[i]}
							<img class="shot" src={p.screenshots[i]} alt="Screenshot {i + 1}" loading="lazy" />
							<label class="check">
								<input type="checkbox" name="remove{i + 1}" /> Remove it
							</label>
						{/if}
						<input
							id="screenshot{i + 1}"
							name="screenshot{i + 1}"
							type="file"
							accept="image/png,image/jpeg,image/webp"
						/>
					</div>
				{/each}
			</Fields>
			<div class="field"><button class="btn small">Save changes</button></div>
		</form>
	</Panel>

	{#if ship}
		<Panel title="Ship">
			{#snippet actions()}
				<a class="btn small ghost" href="/review/ships/{ship.id}">Open review</a>
			{/snippet}
			<Facts>
				<dt>Round</dt>
				<dd>{data.round?.number ?? '-'}</dd>
				<dt>Status</dt>
				<dd><Stamp {...shipStamp[ship.status]} /></dd>
				<dt>Hours</dt>
				<dd>
					{ship.approvedHours !== null ? `${hrs(ship.approvedHours)} approved of ` : ''}{hrs(
						ship.claimedHours
					)} claimed
				</dd>
				<dt>Shipped</dt>
				<dd>{et(ship.createdAt)}</dd>
				{#if ship.reviewNote}
					<dt>Review note</dt>
					<dd>{ship.reviewNote}</dd>
				{/if}
			</Facts>
		</Panel>
	{/if}

	<p class="meta">
		<a href="/admin/audit?type=project&id={p.id}">Changes made to this project</a>
	</p>

	{#snippet aside()}
		<Panel
			title="Kairos"
			note={p.kairosExemptNote
				? undefined
				: 'Let this project ship without picking a Kairos project. Reviewers see your reason on the ship.'}
		>
			{#if p.kairosExemptNote}
				<p class="quote warn small">
					Allowed without Kairos by {data.exemptBy ?? 'an admin'}: {p.kairosExemptNote}
				</p>
				<form method="POST" action="?/unexempt" use:enhance>
					<button class="btn small ghost">Remove exception</button>
				</form>
			{:else}
				<form method="POST" action="?/exempt" use:enhance>
					<div class="field">
						<label for="reason">Reason</label>
						<textarea
							id="reason"
							name="reason"
							required
							minlength="3"
							maxlength="500"
							placeholder="Kairos account exists but never tracked time"></textarea>
					</div>
					<div class="field"><button class="btn small">Allow without Kairos</button></div>
				</form>
			{/if}
		</Panel>

		{#if reopenable}
			<Panel
				title="Reopen ship"
				note="Sends it back as 'needs changes'. They get your note, can edit the project and ship again."
			>
				<form method="POST" action="?/reopen" use:enhance>
					<div class="field">
						<label for="note">Note to them</label>
						<textarea id="note" name="note" required minlength="3"></textarea>
					</div>
					<div class="field"><button class="btn small">Reopen</button></div>
				</form>
			</Panel>
		{/if}

		<Panel title="Delete" danger>
			{#if ship}
				<p class="meta">Projects with a ship can't be deleted.</p>
			{:else}
				<form method="POST" action="?/delete" use:enhance>
					<div class="field">
						<label class="check">
							<input type="checkbox" name="confirm" value="yes" required /> Yes, delete {p.name}
						</label>
					</div>
					<div class="field"><button class="btn small berry">Delete project</button></div>
				</form>
			{/if}
		</Panel>
	{/snippet}
</Split>

<style>
	.meta {
		margin: 0;
	}
	.shot {
		display: block;
		width: 100%;
		max-height: 180px;
		object-fit: contain;
		margin-bottom: var(--s-2);
		background: var(--well);
		border: 1px solid var(--line);
		border-radius: var(--r-1);
	}
</style>
