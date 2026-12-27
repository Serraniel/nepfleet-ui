// SPDX-License-Identifier: AGPL-3.0-or-later
import { type Backend, SESSION, type UserRole } from './backend.ts';
import { fetchAuthStatus } from './login.ts';
import { type Access, allows } from './roles.ts';

/**
 * What the signed-in person may do on each backend, for hiding what their
 * role doesn't allow. Only sign-ins have a role; with a token, nothing is
 * hidden and the backend decides.
 */
class Roles {
	byBackend = $state<Record<string, Access | undefined>>({});
	#asked = new Set<string>();

	/** Asks the backend once per page load, when signed in there. */
	follow(backend: Backend | undefined, token: string | undefined) {
		if (!backend || token !== SESSION || this.#asked.has(backend.id)) return;
		this.#asked.add(backend.id);
		void fetchAuthStatus(backend)
			.then((s) => {
				if (s?.access) this.byBackend[backend.id] = s.access;
			})
			.catch(() => this.#asked.delete(backend.id));
	}

	/** Whether the person may do what needs role, for stack when given. */
	may(backendId: string, role: UserRole, stack?: string): boolean {
		return allows(this.byBackend[backendId], role, stack);
	}
}

export const roles = new Roles();
