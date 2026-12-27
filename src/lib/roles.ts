// SPDX-License-Identifier: AGPL-3.0-or-later
import type { UserRole } from './backend.ts';

/** What a signed-in person may do on a backend, from its /auth/status. */
export interface Access {
	role: UserRole;
	/** Stacks the role is limited to; empty for all. */
	stacks: string[];
}

const RANK: Record<UserRole, number> = { read: 0, apply: 1, edit: 2, admin: 3 };

/**
 * Whether access allows need, for stack when given: as the backend decides.
 * Unknown access (a token, or a backend from before roles) allows it: the
 * backend still refuses, and says why.
 */
export function allows(access: Access | undefined, need: UserRole, stack?: string): boolean {
	if (!access) return true;
	if (RANK[access.role] < RANK[need]) return false;
	if (access.stacks.length === 0) return true;
	// Limited to some stacks: never anything fleet-wide.
	return stack !== undefined && access.stacks.includes(stack);
}
