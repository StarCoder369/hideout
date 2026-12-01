import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { db, schema } from './db/index.js';
import { balance } from './game/season.js';
import { targetStamp } from '../game/labels.js';

export async function unreadCount(userId: number) {
	const [row] = await db
		.select({ n: sql<number>`count(*)::int` })
		.from(schema.notifications)
		.where(and(eq(schema.notifications.userId, userId), isNull(schema.notifications.readAt)));
	return row.n;
}

export async function wallet(userId: number) {
	return { acorns: Math.floor(await balance(userId)) };
}

export async function incomingFixes(shipIds: number[]) {
	if (!shipIds.length) return [];
	return db
		.select({
			bug: schema.bugs,
			raccoon: { name: schema.users.name, githubLogin: schema.users.githubLogin },
			project: { name: schema.projects.name }
		})
		.from(schema.bugs)
		.innerJoin(schema.users, eq(schema.users.id, schema.bugs.raccoonId))
		.innerJoin(schema.ships, eq(schema.ships.id, schema.bugs.shipId))
		.innerJoin(schema.projects, eq(schema.projects.id, schema.ships.projectId))
		.where(inArray(schema.bugs.shipId, shipIds))
		.orderBy(desc(schema.bugs.createdAt));
}

type TargetRow = {
	ship: {
		repoUrl: string;
		demoUrl: string | null;
		commitSha: string;
		screenshots: string[];
		runSteps: string | null;
		tier: number | null;
		status: string;
	} | null;
	project: { name: string; description: string } | null;
	owner: { name: string } | null;
	global: typeof schema.globalTargets.$inferSelect | null;
};

function targetOf({ ship, project, owner, global }: TargetRow) {
	if (ship && project)
		return {
			global: false,
			name: project.name,
			description: project.description,
			owner: owner?.name ?? null,
			repoUrl: ship.repoUrl,
			demoUrl: ship.demoUrl,
			readmeUrl: `${ship.repoUrl}/tree/${ship.commitSha}#readme`,
			screenshot: ship.screenshots[0] ?? null,
			runSteps: ship.runSteps,
			tier: ship.tier,
			rejected: ship.status === 'rejected'
		};
	const g = global!;
	return {
		global: true,
		name: g.name,
		description: g.description,
		owner: null,
		repoUrl: g.repoUrl,
		demoUrl: g.demoUrl,
		readmeUrl: `${g.repoUrl}#readme`,
		screenshot: repoCard(g.repoUrl),
		runSteps: null,
		tier: null,
		rejected: false
	};
}

export function repoCard(repoUrl: string) {
	const path = repoUrl.replace(/^https:\/\/github\.com\//, '');
	return `https://opengraph.githubassets.com/1/${path}`;
}

export async function myTargets(userId: number, roundId: number) {
	const rows = await db
		.select({
			a: schema.assignments,
			ship: {
				repoUrl: schema.ships.repoUrl,
				demoUrl: schema.ships.demoUrl,
				commitSha: schema.ships.commitSha,
				screenshots: schema.ships.screenshots,
				runSteps: schema.ships.runSteps,
				tier: schema.ships.tier,
				status: schema.ships.status
			},
			project: { name: schema.projects.name, description: schema.projects.description },
			owner: { name: schema.users.name },
			global: schema.globalTargets
		})
		.from(schema.assignments)
		.leftJoin(schema.ships, eq(schema.ships.id, schema.assignments.shipId))
		.leftJoin(schema.projects, eq(schema.projects.id, schema.ships.projectId))
		.leftJoin(schema.users, eq(schema.users.id, schema.ships.userId))
		.leftJoin(schema.globalTargets, eq(schema.globalTargets.id, schema.assignments.globalId))
		.where(and(eq(schema.assignments.raccoonId, userId), eq(schema.assignments.roundId, roundId)))
		.orderBy(schema.assignments.id);
	const ids = rows.map((r) => r.a.id);
	const fixes = ids.length
		? await db
				.select()
				.from(schema.bugs)
				.where(inArray(schema.bugs.assignmentId, ids))
				.orderBy(desc(schema.bugs.createdAt))
		: [];
	return rows.map((r) => ({
		a: r.a,
		target: targetOf(r),
		fixes: fixes.filter((f) => f.assignmentId === r.a.id)
	}));
}

export async function targetCards(userId: number, roundId: number) {
	return (await myTargets(userId, roundId)).map((t) => ({
		id: t.a.id,
		name: t.target.name,
		owner: t.target.owner,
		global: t.target.global,
		description: t.target.description,
		screenshot: t.target.screenshot,
		status: targetStamp(t.a.status, t.fixes, t.target.global),
		rejected: t.target.rejected
	}));
}
