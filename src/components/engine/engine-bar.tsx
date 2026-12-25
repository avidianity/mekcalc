'use client';

import { ChevronDown, Copy, FilePlus2, FolderOpen, History, Pencil, Save } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { save } from '@/components/engine/save-engine';
import { undoLoad, useBench } from '@/components/engine/use-bench';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { isFirebaseConfigured } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { useAuth } from '@/store/auth';
import { EMPTY_BENCH, useSpec } from '@/store/spec';

/** The engine on the bench, shown on every page because every calculator works on it. */
export default function EngineBar() {
	const { name, values, link, ready, empty, unsaved } = useBench();
	const userId = useAuth((state) => state.user?.id);
	const setIntent = useAuth((state) => state.setIntent);
	const [saving, setSaving] = useState(false);

	const status = empty
		? 'Nothing entered yet'
		: link
			? unsaved
				? 'Unsaved changes'
				: 'Saved'
			: 'Only on this device';

	const startNew = () => {
		const previous = useSpec.getState().load(EMPTY_BENCH);

		toast('Started a new engine', { action: undoLoad(previous) });
	};

	const revert = () => {
		if (link) {
			const previous = useSpec.getState().load({ name, values: link.saved, link });

			toast(`Back to ${name} as saved`, { action: undoLoad(previous) });
		}
	};

	const saveChanges = async () => {
		if (!userId || !link) {
			setIntent('save');
			return;
		}

		setSaving(true);
		await save(userId, { name, values }, link);
		setSaving(false);
	};

	return (
		<div className='border-b bg-card'>
			<div
				className={cn(
					'mx-auto flex min-h-14 max-w-7xl items-center gap-2 px-4 transition-opacity sm:px-6',
					!ready && 'opacity-0',
				)}
			>
				<DropdownMenu>
					<DropdownMenuTrigger
						disabled={empty}
						className='group -ml-2 flex min-h-12 min-w-0 items-center gap-2 rounded-md px-2 text-left enabled:hover:bg-accent'
					>
						<span className='min-w-0'>
							<span className='block truncate font-bold leading-tight'>{name || 'New engine'}</span>
							<span
								className={cn(
									'block truncate text-[0.8125rem] leading-tight',
									link && unsaved ? 'font-semibold text-dimension' : 'text-muted-foreground',
								)}
							>
								{status}
							</span>
						</span>
						<ChevronDown aria-hidden className='size-4 shrink-0 group-disabled:hidden' />
					</DropdownMenuTrigger>
					<DropdownMenuContent align='start'>
						{link && unsaved ? (
							<DropdownMenuItem onSelect={revert}>
								<History />
								Go back to the saved version
							</DropdownMenuItem>
						) : null}
						{link ? (
							<>
								<DropdownMenuItem onSelect={() => setIntent('rename')}>
									<Pencil />
									Rename
								</DropdownMenuItem>
								<DropdownMenuItem onSelect={() => setIntent('save-as')}>
									<Copy />
									Save as new engine
								</DropdownMenuItem>
							</>
						) : null}
						<DropdownMenuItem onSelect={startNew}>
							<FilePlus2 />
							Start a new engine
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
				{isFirebaseConfigured ? (
					<div className='ml-auto flex shrink-0 gap-2'>
						<Button variant='outline' className='px-3' onClick={() => setIntent('open')}>
							<FolderOpen />
							Open
						</Button>
						<Button className='px-3' onClick={saveChanges} disabled={!unsaved || saving}>
							<Save />
							Save
						</Button>
					</div>
				) : null}
			</div>
		</div>
	);
}
