import { requireAdmin } from '#lib/server/guards.js';
import { queueUnified, retryUnified, unifiedRows } from '#lib/server/game/admin.js';
import { flushUnified, outboxPreview } from '#lib/server/game/unified.js';
import { logAudit } from '#lib/server/audit.js';
import { attempt, num } from '#lib/server/actions.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireAdmin(locals);
	const rows = await unifiedRows();
	return {
		rows: await Promise.all(
			rows.map(async (r) => {
				if (r.o.state === 'sent') return { ...r, preview: null };
				const p = await outboxPreview(r.o);
				// Round-tripped through JSON so it's exactly the body Airtable gets.
				const fields: Record<string, unknown> = p ? JSON.parse(JSON.stringify(p.fields)) : {};
				return { ...r, preview: p && { fields, warnings: p.warnings } };
			})
		)
	};
};

export const actions: Actions = {
	retry: async ({ request, locals }) => {
		const me = requireAdmin(locals);
		const f = await request.formData();
		return attempt(
			() => retryUnified(me, num(f, 'id') || null),
			'Queued again. It goes out on the next timer run.'
		);
	},
	queue: async ({ request, locals }) => {
		const me = requireAdmin(locals);
		const f = await request.formData();
		return attempt(
			() => queueUnified(me, num(f, 'id') || null),
			'Queued. It goes out on the next timer run.'
		);
	},
	send: async ({ locals }) => {
		const me = requireAdmin(locals);
		return attempt(async () => {
			await flushUnified();
			await logAudit(me.id, 'unified.flush');
		}, 'Sent what was queued.');
	}
};
