import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type User = {
	id: string;
	name: string;
	email: string;
};

/** Something that needs an account. It waits while the user signs in, then carries on. */
export type Intent = 'sign-in' | 'save' | 'save-as' | 'rename' | 'open';

type AuthState = {
	user: User | null;
	/** `restoring` until it is known whether someone is signed in on this device. */
	status: 'restoring' | 'signed-in' | 'signed-out';
	intent: Intent | null;
	setUser: (user: User | null) => void;
	setIntent: (intent: Intent | null) => void;
};

/**
 * Firebase takes a moment to load and confirm the session. The last account is remembered so
 * that a returning user is shown as signed in at once instead of being asked to sign in again.
 */
export const useAuth = create<AuthState>()(
	persist(
		(set) => ({
			user: null,
			status: 'restoring',
			intent: null,
			setUser: (user) =>
				set((state) => ({
					user,
					status: user ? 'signed-in' : 'signed-out',
					intent: user && state.intent === 'sign-in' ? null : state.intent,
				})),
			setIntent: (intent) => set({ intent }),
		}),
		{
			name: 'mekcalc-account',
			version: 1,
			storage: createJSONStorage(() => localStorage),
			partialize: ({ user }) => ({ user }),
			merge: (persisted, current) => {
				const user = (persisted as { user?: User | null } | undefined)?.user ?? null;

				return user ? { ...current, user, status: 'signed-in' } : current;
			},
			skipHydration: true,
		},
	),
);
