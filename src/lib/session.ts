import { toast } from 'sonner';
import { getFirebase } from '@/lib/firebase';
import { useAuth } from '@/store/auth';

const DISMISSED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

const MESSAGES: Record<string, string> = {
	'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups, then try again.',
	'auth/network-request-failed': 'No connection. Sign in once you are back online.',
	'auth/unauthorized-domain': 'Google sign-in is not enabled for this address.',
};

/** Opens Google's account chooser. The session listener picks up the result. */
export async function signInWithGoogle() {
	try {
		const { auth, authModule } = await getFirebase();
		const provider = new authModule.GoogleAuthProvider();

		// Always offer the choice, because saved engines belong to the account that saved them.
		provider.setCustomParameters({ prompt: 'select_account' });
		await authModule.signInWithPopup(auth, provider);
	} catch (error) {
		const code = (error as { code?: string }).code ?? '';

		if (!DISMISSED.includes(code)) {
			console.error('Sign-in failed:', error);
			toast.error(MESSAGES[code] ?? 'Sign-in failed. Check your connection, then try again.');
		}
	}
}

export async function signOut() {
	const { user, setUser } = useAuth.getState();

	try {
		const { auth, authModule } = await getFirebase();

		// Cleared first, so the session listener can tell this apart from an expired session.
		setUser(null);
		await authModule.signOut(auth);
		toast('Signed out. Your measurements stay on this device.');
	} catch (error) {
		console.error('Sign-out failed:', error);
		setUser(user);
		toast.error('Sign-out failed. Try again.');
	}
}
