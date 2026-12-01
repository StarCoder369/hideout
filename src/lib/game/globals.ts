export const GLOBAL_ORG = 'hackclub';

export type RepoFacts = { owner: string; stars: number; archived: boolean; private: boolean };

export function globalProblem(repo: RepoFacts, login: string, minStars: number) {
	if (repo.private) return "We couldn't find that repo on GitHub. Is it public?";
	if (repo.owner === login.toLowerCase()) return "You can't pick your own repo.";
	if (repo.archived) return 'That repo is archived.';
	if (repo.owner !== GLOBAL_ORG && repo.stars < minStars)
		return `That repo isn't in the Hack Club org and has fewer than ${minStars} stars.`;
	return null;
}
