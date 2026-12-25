import type { SpecKey, SpecValues } from '@/store/spec';

export type FieldDefinition = {
	/** Name of the field in the older saves each calculator made. Changing it breaks those. */
	key: string;
	/** Where the value lives in the shared engine spec. */
	spec: SpecKey;
	label: string;
	unit?: string;
	hint?: string;
	min: number;
	max?: number;
	/** Optional fields may stay empty without holding back a result. */
	optional?: boolean;
	/** Offers the value of a related measurement, for example the cylinder bore for the gasket. */
	suggestion?: { from: SpecKey; label: string };
};

export type Readout = {
	label: string;
	value: string | null;
	unit?: string;
};

export type CalculatorDefinition = {
	id: string;
	title: string;
	href: string;
	/** Firestore collection under `users/{id}` with the older saves this calculator made. */
	collection: string;
	fields: readonly FieldDefinition[];
	/** Measurements that can stand in for one of the fields. */
	parts?: readonly FieldDefinition[];
	/** Results for the given measurements. The first one is the headline. */
	summarize: (values: SpecValues) => readonly [Readout, ...Readout[]];
};
