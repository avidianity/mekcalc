import type { FieldDefinition } from '@/calculators/types';
import { calculators } from '@/calculators/definitions';
import { SPEC_DEFAULTS, SPEC_KEYS, type SpecValues } from '@/store/spec';

type StoredData = Record<string, unknown>;

/** Explains why a value cannot be used, or returns `null` when it can. */
export function fieldError({ min, max }: FieldDefinition, value: number | null): string | null {
	if (value === null) {
		return null;
	}

	if (value < min) {
		return `Enter ${min} or more.`;
	}

	if (max !== undefined && value > max) {
		return `Enter ${max} or less.`;
	}

	return null;
}

export function isComplete(fields: readonly FieldDefinition[], values: SpecValues) {
	return fields.every((field) => {
		const value = values[field.spec];

		return value === null ? field.optional === true : fieldError(field, value) === null;
	});
}

const readNumber = (value: unknown) =>
	typeof value === 'number' && Number.isFinite(value) ? value : undefined;

const readName = (value: unknown) =>
	typeof value === 'string' && value.trim() ? value.trim() : 'Untitled';

/** Reads a saved engine. Measurements that are missing or malformed fall back to their default. */
export function parseEngine(data: StoredData): { name: string; values: SpecValues } {
	const stored = (data.values ?? {}) as StoredData;
	const values: SpecValues = { ...SPEC_DEFAULTS };

	for (const key of SPEC_KEYS) {
		values[key] = stored[key] === null ? null : (readNumber(stored[key]) ?? SPEC_DEFAULTS[key]);
	}

	return { name: readName(data.name), values };
}

/** A document that one calculator saved on its own, before whole engines could be saved. */
export type OlderRecord = {
	collection: string;
	id: string;
	/** Title of the calculator that saved it. */
	calculator: string;
	name: string;
	values: Partial<SpecValues>;
	data: StoredData;
};

/** Older records that describe the same engine. */
export type OlderSave = {
	name: string;
	records: OlderRecord[];
	values: Partial<SpecValues>;
};

export function parseOlderRecord(collection: string, id: string, data: StoredData): OlderRecord {
	const definition = calculators.find((calculator) => calculator.collection === collection);
	const values: Partial<SpecValues> = {};

	for (const { key, spec } of definition?.fields ?? []) {
		const value = readNumber(data[key]);

		if (value !== undefined) {
			values[spec] = value;
		}
	}

	return {
		collection,
		id,
		calculator: definition?.title ?? collection,
		name: readName(data.name),
		values,
		data,
	};
}

const agree = (a: Partial<SpecValues>, b: Partial<SpecValues>) =>
	SPEC_KEYS.every((key) => a[key] === undefined || b[key] === undefined || a[key] === b[key]);

/**
 * Puts records with the same name together, so one tap restores the whole engine.
 * Records that disagree on a measurement stay apart, because only the builder knows which is right.
 */
export function groupOlderRecords(records: readonly OlderRecord[]): OlderSave[] {
	const saves: OlderSave[] = [];

	for (const record of records) {
		const match = saves.find(
			({ name, records: grouped, values }) =>
				name.toLowerCase() === record.name.toLowerCase() &&
				grouped.every(({ collection }) => collection !== record.collection) &&
				agree(values, record.values),
		);

		if (match) {
			match.records.push(record);
			Object.assign(match.values, record.values);
		} else {
			saves.push({ name: record.name, records: [record], values: { ...record.values } });
		}
	}

	return saves.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}
