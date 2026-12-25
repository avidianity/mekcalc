'use client';

import { LogOut, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { isFirebaseConfigured } from '@/lib/firebase';
import { signInWithGoogle, signOut } from '@/lib/session';
import { useAuth } from '@/store/auth';

export default function AccountButton() {
	const user = useAuth((state) => state.user);
	const status = useAuth((state) => state.status);
	const setIntent = useAuth((state) => state.setIntent);

	if (!isFirebaseConfigured) {
		return null;
	}

	if (!user) {
		return (
			<Button
				variant='ghost'
				onClick={() => setIntent('sign-in')}
				// Holds its place while the session is restored, instead of flashing "Sign in".
				className={status === 'restoring' ? 'invisible' : undefined}
			>
				Sign in
			</Button>
		);
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant='ghost' size='icon' aria-label={`Account: ${user.email || user.name}`}>
					<span
						aria-hidden
						className='grid size-8 place-items-center rounded-full bg-foreground text-sm font-bold uppercase text-background'
					>
						{(user.name || user.email).charAt(0)}
					</span>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align='end' className='max-w-[calc(100vw-2rem)]'>
				<DropdownMenuLabel>
					<span className='block truncate font-semibold text-foreground'>{user.name}</span>
					<span className='block truncate font-normal'>{user.email}</span>
				</DropdownMenuLabel>
				<DropdownMenuItem onSelect={signInWithGoogle}>
					<UsersRound />
					Switch account
				</DropdownMenuItem>
				<DropdownMenuItem onSelect={signOut}>
					<LogOut />
					Sign out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
