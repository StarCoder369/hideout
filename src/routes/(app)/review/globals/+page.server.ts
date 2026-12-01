import { requireStaff } from '#lib/server/guards.js';
import { globalFixQueue } from '#lib/server/game/globals.js';
import { reviewGlobalFix, SEVERITIES, type Severity } from '#lib/server/game/bugs.js';
import { GameError } from '#lib/server/game/ships.js';
import { attempt, num, str } from '#lib/server/actions.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	requireStaff(locals);
	return { fixes: await globalFixQueue() };
};

const done: Record<string, string> = {
	accepted: 'Accepted: the fix counts.',
	invalid: 'Marked as not a bug.',
	duplicate: 'Marked as a duplicate.'
};

export const actions: Actions = {
	review: async ({ request, locals }) => {
		const me = requireStaff(locals);
		const f = await request.formData();
		const outcome = str(f, 'outcome') as 'accepted' | 'invalid' | 'duplicate';
		const severity = str(f, 'severity') as Severity;
		return attempt(async () => {
			if (!(outcome in done)) throw new GameError('Pick an outcome.');
			await reviewGlobalFix(me, num(f, 'bugId'), {
				outcome,
				severity: SEVERITIES.includes(severity) ? severity : undefined,
				note: str(f, 'note')
			});
		}, done[outcome] ?? 'Saved.');
	}
};
