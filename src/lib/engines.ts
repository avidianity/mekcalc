import { calculators } from '@/calculators/definitions';
import {
	groupOlderRecords,
	type OlderRecord,
	type OlderSave,
	parseEngine,
	parseOlderRecord,
} from '@/calculators/records';
import { getFirebase, listen } from '@/lib/firebase';
import type { SpecValues } from '@/store/spec';

/** Firestore collection under `users/{id}`. */
const ENGINES = 'engines';

/** How long to wait for the server before treating a write as queued. */
const PATIENCE = 4000;

export type SavedEngine = {
	id: string;
	name: string;
	values: SpecValues;
	updatedAt: Date | null;
};

type Write = {
	/** Set when the server has not confirmed yet. The write is stored and sent once online. */
	queued: Promise<void> | null;
};

/** Firestore writes never finish while offline, so waiting for one has to end at some point. */
async function settle(write: Promise<void>): Promise<Write> {
	const confirmed = await Promise.race([
		write.then(() => true),
		new Promise<false>((resolve) => {
			setTimeout(() => resolve(false), navigator.onLine ? PATIENCE : 0);
		}),
	]);

	return { queued: confirmed ? null : write };
}

/** Creates an engine, or overwrites the one with `id`. */
export async function saveEngine(
	userId: string,
	id: string | null,
	name: string,
	values: SpecValues,
): Promise<Write & { id: string }> {
	const { database, firestoreModule } = await getFirebase();
	const { collection, doc, serverTimestamp, setDoc } = firestoreModule;
	const engines = collection(database, 'users', userId, ENGINES);
	const reference = id ? doc(engines, id) : doc(engines);
	const write = await settle(setDoc(reference, { name, values, updatedAt: serverTimestamp() }));

	return { id: reference.id, ...write };
}

export async function deleteEngine(userId: string, id: string) {
	const { database, firestoreModule } = await getFirebase();
	const { deleteDoc, doc } = firestoreModule;

	return settle(deleteDoc(doc(database, 'users', userId, ENGINES, id)));
}

/** Live list of a user's engines, last saved first. */
export function watchEngines(
	userId: string,
	onChange: (engines: SavedEngine[]) => void,
	onError: (error: unknown) => void,
) {
	return listen(
		({ database, firestoreModule: { collection, onSnapshot, Timestamp } }) =>
			onSnapshot(
				collection(database, 'users', userId, ENGINES),
				(snapshot) =>
					onChange(
						snapshot.docs
							.map((document) => {
								const data = document.data({ serverTimestamps: 'estimate' });

								return {
									id: document.id,
									...parseEngine(data),
									updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : null,
								};
							})
							.sort((a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0)),
					),
				onError,
			),
		onError,
	);
}

/**
 * Follows one engine on the server. `onChange` gets `null` once it is deleted.
 * Copies from this device are skipped, because they can be older than the bench.
 */
export function watchEngine(
	userId: string,
	id: string,
	onChange: (engine: { name: string; values: SpecValues } | null) => void,
) {
	const onError = (error: unknown) => console.error('Engine sync stopped:', error);

	return listen(
		({ database, firestoreModule: { doc, onSnapshot } }) =>
			onSnapshot(
				doc(database, 'users', userId, ENGINES, id),
				{ includeMetadataChanges: true },
				(snapshot) => {
					if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
						onChange(snapshot.exists() ? parseEngine(snapshot.data()) : null);
					}
				},
				onError,
			),
		onError,
	);
}

/** Saves made per calculator, before whole engines could be saved. */
export async function loadOlderSaves(userId: string): Promise<OlderSave[]> {
	const { database, firestoreModule } = await getFirebase();
	const { collection, getDocs } = firestoreModule;
	const snapshots = await Promise.all(
		calculators.map((calculator) =>
			getDocs(collection(database, 'users', userId, calculator.collection)),
		),
	);

	return groupOlderRecords(
		snapshots.flatMap((snapshot, index) =>
			snapshot.docs.map((document) =>
				parseOlderRecord(calculators[index].collection, document.id, document.data()),
			),
		),
	);
}

async function writeOlderRecords(
	userId: string,
	records: readonly OlderRecord[],
	action: 'delete' | 'restore',
) {
	const { database, firestoreModule } = await getFirebase();
	const { doc, writeBatch } = firestoreModule;
	const batch = writeBatch(database);

	for (const { collection, id, data } of records) {
		const reference = doc(database, 'users', userId, collection, id);

		if (action === 'delete') {
			batch.delete(reference);
		} else {
			batch.set(reference, data);
		}
	}

	return settle(batch.commit());
}

export const deleteOlderSave = (userId: string, { records }: OlderSave) =>
	writeOlderRecords(userId, records, 'delete');

export const restoreOlderSave = (userId: string, { records }: OlderSave) =>
	writeOlderRecords(userId, records, 'restore');
