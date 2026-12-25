'use client';

import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { displacementCalculator, staticCompressionCalculator } from '@/calculators/definitions';
import type { OlderSave } from '@/calculators/records';
import { ReadoutValue } from '@/components/calculator/readouts';
import { undoLoad, useBench } from '@/components/engine/use-bench';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import {
	deleteEngine,
	deleteOlderSave,
	loadOlderSaves,
	restoreOlderSave,
	type SavedEngine,
	saveEngine,
	watchEngines,
} from '@/lib/engines';
import { signInWithGoogle } from '@/lib/session';
import type { User } from '@/store/auth';
import { type Bench, resolveSpec, SPEC_DEFAULTS, type SpecValues, useSpec } from '@/store/spec';

const SEARCH_THRESHOLD = 8;

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });
const listFormat = new Intl.ListFormat('en', { type: 'conjunction' });

type Deleted = { name: string; undo: () => Promise<unknown> };

type RowProps = {
	name: string;
	detail: string | null;
	values: SpecValues;
	onOpen: () => void;
	onDelete: () => void;
};

function Row({ name, detail, values, onOpen, onDelete }: RowProps) {
	const resolved = resolveSpec(values);
	const [size] = displacementCalculator.summarize(resolved);
	const [compression] = staticCompressionCalculator.summarize(resolved);

	return (
		<li className='flex items-center gap-1'>
			<button
				type='button'
				onClick={onOpen}
				className='flex min-h-14 min-w-0 flex-1 items-center justify-between gap-4 rounded-md px-2 py-1.5 text-left hover:bg-accent'
			>
				<span className='min-w-0'>
					<span className='block truncate font-semibold'>{name}</span>
					{detail ? <span className='block text-sm text-muted-foreground'>{detail}</span> : null}
				</span>
				<span className='flex shrink-0 flex-col items-end leading-tight'>
					{size.value ? <ReadoutValue value={size.value} unit={size.unit} /> : null}
					{compression.value ? (
						<ReadoutValue
							value={compression.value}
							unit={compression.unit}
							className='text-sm text-muted-foreground'
						/>
					) : null}
				</span>
			</button>
			<Button variant='ghost' size='icon' aria-label={`Delete ${name}`} onClick={onDelete}>
				<Trash2 />
			</Button>
		</li>
	);
}

export default function OpenDialog({ user, onClose }: { user: User; onClose: () => void }) {
	const { unsaved } = useBench();
	const [engines, setEngines] = useState<SavedEngine[] | null>(null);
	const [olderSaves, setOlderSaves] = useState<OlderSave[] | null>(null);
	const [failed, setFailed] = useState(false);
	const [query, setQuery] = useState('');
	const [deleted, setDeleted] = useState<Deleted | null>(null);

	useEffect(() => {
		const fail = (error: unknown) => {
			console.error('Saved engines failed to load:', error);
			setFailed(true);
		};

		loadOlderSaves(user.id).then(setOlderSaves, fail);

		return watchEngines(user.id, setEngines, fail);
	}, [user.id]);

	const matches = <T extends { name: string }>(items: T[] | null) =>
		items?.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase())) ?? [];

	const total = (engines?.length ?? 0) + (olderSaves?.length ?? 0);
	const shownEngines = matches(engines);
	const shownOlderSaves = matches(olderSaves);
	const loading = !failed && (engines === null || olderSaves === null);

	const open = (bench: Bench) => {
		const previous = useSpec.getState().load(bench);

		onClose();

		if (unsaved) {
			toast(`Opened ${bench.name}. Your unsaved measurements were replaced.`, {
				action: undoLoad(previous),
			});
		}
	};

	const openOlderSave = ({ name, values }: OlderSave) => {
		open({ name, values: { ...SPEC_DEFAULTS, ...values }, link: null });

		if ((values.cylinders ?? 1) > 1 && values.unsweptVolume !== undefined) {
			toast.warning('Check the unswept volume. It is now per cylinder, not for the whole engine.', {
				duration: 10_000,
			});
		}
	};

	const remove = async (name: string, run: () => Promise<unknown>, undo: Deleted['undo']) => {
		try {
			await run();
			setDeleted({ name, undo });
		} catch (error) {
			console.error('Delete failed:', error);
			toast.error('Not deleted. Check your connection, then try again.');
		}
	};

	const removeEngine = ({ id, name, values }: SavedEngine) => {
		const { link } = useSpec.getState();
		const linked = link?.id === id;

		return remove(
			name,
			async () => {
				await deleteEngine(user.id, id);

				if (linked) {
					useSpec.setState({ link: null });
				}
			},
			async () => {
				await saveEngine(user.id, id, name, values);

				if (linked) {
					useSpec.setState({ link });
				}
			},
		);
	};

	const removeOlderSave = (save: OlderSave) =>
		remove(
			save.name,
			async () => {
				await deleteOlderSave(user.id, save);
				setOlderSaves((saves) => saves?.filter((other) => other !== save) ?? null);
			},
			async () => {
				await restoreOlderSave(user.id, save);
				setOlderSaves(await loadOlderSaves(user.id));
			},
		);

	const undoDelete = async () => {
		try {
			await deleted?.undo();
			setDeleted(null);
		} catch (error) {
			console.error('Restore failed:', error);
			toast.error('Not restored. Check your connection, then try again.');
		}
	};

	return (
		<Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Open an engine</DialogTitle>
					<DialogDescription className='break-words'>Saved by {user.email}</DialogDescription>
				</DialogHeader>
				{total > SEARCH_THRESHOLD ? (
					<input
						type='search'
						aria-label='Search by name'
						placeholder='Search by name'
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						className='h-12 rounded-md border border-input bg-field px-3 text-base'
					/>
				) : null}
				{deleted ? (
					<div
						role='status'
						className='flex items-center justify-between gap-4 rounded-md bg-muted py-1 pl-3 pr-1 text-sm'
					>
						<span className='min-w-0 truncate'>Deleted {deleted.name}</span>
						<Button variant='ghost' onClick={undoDelete}>
							Undo
						</Button>
					</div>
				) : null}
				{failed ? (
					<p role='alert' className='text-sm'>
						Some saved engines did not load. Check your connection, then open this again.
					</p>
				) : null}
				{loading ? (
					<p role='status' className='text-sm text-muted-foreground'>
						Loading your engines
					</p>
				) : null}
				{!loading && !failed && total === 0 ? (
					<div className='grid gap-4 text-sm'>
						<p>
							This account has no saved engines. If you saved some before, you may have used another
							Google account.
						</p>
						<Button variant='outline' onClick={signInWithGoogle}>
							Switch account
						</Button>
					</div>
				) : null}
				{total > 0 && shownEngines.length + shownOlderSaves.length === 0 ? (
					<p className='text-sm'>No name matches your search.</p>
				) : null}
				{shownEngines.length > 0 ? (
					<ul className='-mx-2 divide-y'>
						{shownEngines.map((engine) => (
							<Row
								key={engine.id}
								name={engine.name}
								detail={engine.updatedAt && dateFormat.format(engine.updatedAt)}
								values={engine.values}
								onOpen={() =>
									open({
										name: engine.name,
										values: engine.values,
										link: { id: engine.id, userId: user.id, saved: engine.values },
									})
								}
								onDelete={() => removeEngine(engine)}
							/>
						))}
					</ul>
				) : null}
				{shownOlderSaves.length > 0 ? (
					<section aria-labelledby='older-saves'>
						<h3 id='older-saves' className='font-bold'>
							Older saves
						</h3>
						<p className='mt-1 text-sm text-muted-foreground'>
							From before one save covered the whole engine. Open one and save it to bring it over.
						</p>
						<ul className='-mx-2 mt-2 divide-y'>
							{shownOlderSaves.map((save) => (
								<Row
									key={save.records.map(({ collection, id }) => `${collection}/${id}`).join()}
									name={save.name}
									detail={listFormat.format(save.records.map(({ calculator }) => calculator))}
									values={{ ...SPEC_DEFAULTS, ...save.values }}
									onOpen={() => openOlderSave(save)}
									onDelete={() => removeOlderSave(save)}
								/>
							))}
						</ul>
					</section>
				) : null}
			</DialogContent>
		</Dialog>
	);
}
