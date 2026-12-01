import { redirect } from '@sveltejs/kit';
import { gameState } from '#lib/server/game/season.js';
import { shipsIn } from '#lib/server/game/ships.js';
import { pickGlobal } from '#lib/server/game/globals.js';
import { targetCards } from '#lib/server/views.js';
import { attempt, str } from '#lib/server/actions.js';
import { rateLimit } from '#lib/server/ratelimit.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user!;
	const { raid: round, config } = await gameState();
	const rules = {
		responseHours: config.responseHours,
		maxPairPrsPerRound: config.maxPairPrsPerRound,
		globalMinStars: config.globalMinStars
	};
	if (!round) return { targets: [], shipped: false, config: rules, raidRound: null };
	return {
		targets: await targetCards(user.id, round.id),
		raidRound: { phase: round.phase, scoringEndsAt: round.scoringEndsAt },
		shipped: (await shipsIn(user.id, [round.id])).length > 0,
		config: rules
	};
};

export const actions: Actions = {
	pick: async ({ request, locals }) => {
		const f = await request.formData();
		return attempt(async () => {
			rateLimit(locals.user!.id, 'pickGlobal');
			const id = await pickGlobal(locals.user!, str(f, 'repoUrl'));
			redirect(303, `/break/targets/${id}`);
		});
	}
};
