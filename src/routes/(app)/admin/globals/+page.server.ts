import { requireAdmin } from '#lib/server/guards.js';
import { allGlobals, saveGlobal } from '#lib/server/game/globals.js';
import { attempt, num, str } from '#lib/server/actions.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	requireAdmin(locals);
	const globals = await allGlobals();
	const editId = Number(url.searchParams.get('edit'));
	return { globals, editing: globals.find((g) => g.id === editId) ?? null };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const me = requireAdmin(locals);
		const f = await request.formData();
		const id = num(f, 'id') || null;
		return attempt(
			() =>
				saveGlobal(me, id, {
					name: str(f, 'name'),
					description: str(f, 'description'),
					repoUrl: str(f, 'repoUrl'),
					demoUrl: str(f, 'demoUrl'),
					active: f.get('active') === 'on'
				}),
			id ? 'Global target saved.' : 'Global target added.'
		);
	}
};
