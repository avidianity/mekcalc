'use client';

import OpenDialog from '@/components/engine/open-dialog';
import SaveDialog from '@/components/engine/save-dialog';
import SignInDialog from '@/components/engine/sign-in-dialog';
import { useAuth } from '@/store/auth';

/** Shows the dialog for what the user asked to do, after signing in when that is needed. */
export default function EngineDialogs() {
	const { intent, setIntent, user } = useAuth();
	const close = () => setIntent(null);

	if (!intent) {
		return null;
	}

	if (!user) {
		return <SignInDialog intent={intent} onClose={close} />;
	}

	if (intent === 'sign-in') {
		return null;
	}

	return intent === 'open' ? (
		<OpenDialog key={user.id} user={user} onClose={close} />
	) : (
		<SaveDialog key={user.id} userId={user.id} mode={intent} onClose={close} />
	);
}
