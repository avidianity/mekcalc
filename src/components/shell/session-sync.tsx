'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { watchEngine } from '@/lib/engines';
import { isFirebaseConfigured, listen } from '@/lib/firebase';
import { useAuth } from '@/store/auth';
import { resolveSpec, sameValues, SPEC_STORAGE_KEY, useSpec } from '@/store/spec';

/** Follows the Firebase session, and tries again once online when Firebase could not load. */
function followSession() {
	let stop = () => {};

	const start = () => {
		stop();
		stop = listen(
			({ auth, authModule }) =>
				authModule.onAuthStateChanged(auth, (account) => {
					const { user, setIntent, setUser } = useAuth.getState();

					setUser(
						account && {
							id: account.uid,
							name: account.displayName ?? '',
							email: account.email ?? '',
						},
					);

					if (user && !account) {
						toast('You are signed out. Your measurements are still here.', {
							action: { label: 'Sign in', onClick: () => setIntent('sign-in') },
						});
					}
				}),
			(error) => {
				console.error('Firebase failed to load:', error);

				if (useAuth.getState().status === 'restoring') {
					useAuth.getState().setUser(null);
				}

				window.addEventListener('online', start, { once: true });
			},
		);
	};

	start();

	return () => {
		window.removeEventListener('online', start);
		stop();
	};
}

/** Restores this device's measurements and account, then keeps both up to date. */
export default function SessionSync() {
	const userId = useAuth((state) => state.user?.id);
	const engineId = useSpec(({ link }) => (link && link.userId === userId ? link.id : undefined));

	useEffect(() => {
		useSpec.persist.rehydrate();
		useAuth.persist.rehydrate();

		// Another tab changed the measurements.
		const onStorage = ({ key }: StorageEvent) => {
			if (key === SPEC_STORAGE_KEY) {
				useSpec.persist.rehydrate();
			}
		};

		window.addEventListener('storage', onStorage);

		return () => window.removeEventListener('storage', onStorage);
	}, []);

	useEffect(() => (isFirebaseConfigured ? followSession() : undefined), []);

	useEffect(() => {
		if (!userId || !engineId) {
			return;
		}

		return watchEngine(userId, engineId, (engine) => {
			const { mergeSaved, values } = useSpec.getState();

			if (!engine) {
				useSpec.setState({ link: null });
				return;
			}

			mergeSaved(engine.name, engine.values);

			if (!sameValues(resolveSpec(values), resolveSpec(useSpec.getState().values))) {
				toast(`${engine.name} was updated from another device`);
			}
		});
	}, [userId, engineId]);

	return null;
}
