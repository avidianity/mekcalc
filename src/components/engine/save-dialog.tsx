'use client';

import { type FormEvent, useState } from 'react';
import { save } from '@/components/engine/save-engine';
import { useBench } from '@/components/engine/use-bench';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';

const TEXT = {
	save: {
		title: 'Save engine',
		description: 'Saves the measurements from every calculator under one name.',
		action: 'Save',
	},
	'save-as': {
		title: 'Save as new engine',
		description: 'Keeps the engine you opened as it was and continues with a copy.',
		action: 'Save as new',
	},
	rename: {
		title: 'Rename engine',
		description: 'Changes the name only. Unsaved measurements stay unsaved.',
		action: 'Rename',
	},
};

type Props = {
	userId: string;
	mode: keyof typeof TEXT;
	onClose: () => void;
};

export default function SaveDialog({ userId, mode, onClose }: Props) {
	const { name: current, values, link } = useBench();
	const [name, setName] = useState(current);
	const [saving, setSaving] = useState(false);
	const { title, description, action } = TEXT[mode];
	const trimmed = name.trim();

	const submit = async (event: FormEvent) => {
		event.preventDefault();

		if (!trimmed || saving) {
			return;
		}

		setSaving(true);

		const engine = { name: trimmed, values: mode === 'rename' && link ? link.saved : values };

		if (await save(userId, engine, mode === 'save-as' ? null : link)) {
			onClose();
		} else {
			setSaving(false);
		}
	};

	return (
		<Dialog open onOpenChange={(open) => !open && onClose()}>
			<DialogContent>
				<form onSubmit={submit} className='grid gap-5'>
					<DialogHeader>
						<DialogTitle>{title}</DialogTitle>
						<DialogDescription>{description}</DialogDescription>
					</DialogHeader>
					<label className='grid gap-1.5 text-sm font-semibold'>
						Name
						<input
							value={name}
							onChange={(event) => setName(event.target.value)}
							onFocus={(event) => event.target.select()}
							placeholder='The bike or the customer'
							autoComplete='off'
							enterKeyHint='done'
							maxLength={80}
							className='h-12 rounded-md border border-input bg-field px-3 text-base font-medium placeholder:font-normal placeholder:text-muted-foreground'
						/>
					</label>
					<DialogFooter>
						<Button type='submit' disabled={!trimmed || saving}>
							{saving ? 'Saving' : action}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
