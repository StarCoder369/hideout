import { describe, expect, it } from 'vitest';
import { globalProblem, type RepoFacts } from '../../src/lib/game/globals.js';

const repo = (over: Partial<RepoFacts> = {}): RepoFacts => ({
	owner: 'someone',
	stars: 300,
	archived: false,
	private: false,
	...over
});

describe('global target rules', () => {
	it('takes any live Hack Club repo, whatever its stars', () => {
		expect(globalProblem(repo({ owner: 'hackclub', stars: 0 }), 'maya', 300)).toBeNull();
	});

	it('takes other repos from the star line up', () => {
		expect(globalProblem(repo({ stars: 300 }), 'maya', 300)).toBeNull();
		expect(globalProblem(repo({ stars: 299 }), 'maya', 300)).toMatch(/fewer than 300 stars/);
	});

	it('turns down archived, private and your own repos', () => {
		expect(globalProblem(repo({ owner: 'hackclub', archived: true }), 'maya', 300)).toMatch(
			/archived/
		);
		expect(globalProblem(repo({ private: true, stars: 5000 }), 'maya', 300)).toMatch(/public/);
		expect(globalProblem(repo({ owner: 'maya', stars: 5000 }), 'Maya', 300)).toMatch(/your own/);
	});
});
