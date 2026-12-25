'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { signInWithGoogle } from '@/lib/session';
import type { Intent } from '@/store/auth';

const TITLES: Record<Intent, string> = {
	'sign-in': 'Sign in',
	save: 'Sign in to save this engine',
	'save-as': 'Sign in to save this engine',
	rename: 'Sign in to rename this engine',
	open: 'Sign in to open your engines',
};

/** Shown until someone is signed in, after which the dialog they asked for takes its place. */
export default function SignInDialog({ intent, onClose }: { intent: Intent; onClose: () => void }) {
	const [pending, setPending] = useState(false);

	const signIn = async () => {
		setPending(true);
		await signInWithGoogle();
		setPending(false);
	};

	return (
		<Dialog open onOpenChange={(open) => !open && onClose()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{TITLES[intent]}</DialogTitle>
					<DialogDescription>
						Saved engines belong to the Google account you choose, and open on any device where you
						use it. You stay signed in here until you sign out.
					</DialogDescription>
				</DialogHeader>
				<Button onClick={signIn} disabled={pending}>
					{pending ? 'Waiting for Google' : 'Continue with Google'}
				</Button>
			</DialogContent>
		</Dialog>
	);
}
