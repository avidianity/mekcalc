import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { cylinderVolume, derive, unsweptVolumeFromParts } from '@/lib/formulas';

/**
 * Every measurement of the engine on the bench. Calculators read and write the same keys,
 * so a bore entered once is available everywhere. The keys are also the field names of saved
 * engines, so renaming one breaks existing saves.
 */
export const SPEC_DEFAULTS = {
	cylinders: 1,
	bore: null,
	stroke: null,
	unsweptVolume: null,
	chamberVolume: null,
	deckClearance: 0,
	pistonDome: 0,
	ivcAngle: null,
	gasketBore: null,
	gasketThickness: null,
	ivo: null,
	ivc: null,
	evo: null,
	evc: null,
	rodLength: null,
	pistonRpm: null,
	hp: null,
	injectors: 1,
	maxIDC: 80,
	bsfc: 0.5,
	primaryDriveRatio: null,
	tireWidth: null,
	tireAspectRatio: null,
	rimSize: null,
	maximumRPM: null,
	frontSprocket: null,
	rearSprocket: null,
	firstGearFront: null,
	firstGearRear: null,
	secondGearFront: null,
	secondGearRear: null,
	thirdGearFront: null,
	thirdGearRear: null,
	fourthGearFront: null,
	fourthGearRear: null,
	fifthGearFront: null,
	fifthGearRear: null,
	sixthGearFront: null,
	sixthGearRear: null,
} as const satisfies Record<string, number | null>;

export type SpecKey = keyof typeof SPEC_DEFAULTS;
export type SpecValues = Record<SpecKey, number | null>;

export const SPEC_KEYS = Object.keys(SPEC_DEFAULTS) as SpecKey[];

/** The saved engine that the bench was opened from. */
export type EngineLink = {
	id: string;
	/** Saved engines belong to one account. The link is ignored while another one is signed in. */
	userId: string;
	/** The measurements as last saved, which tells unsaved changes apart. */
	saved: SpecValues;
};

/** What can be put on the bench, and put back by an undo. */
export type Bench = {
	name: string;
	values: SpecValues;
	link: EngineLink | null;
};

type SpecState = Bench & {
	/** False until the measurements stored on this device have been read. */
	ready: boolean;
	setValue: (key: SpecKey, value: number | null) => void;
	reset: (keys: readonly SpecKey[]) => void;
	/** Replaces everything on the bench and returns what was there. */
	load: (bench: Bench) => Bench;
	/** Takes over what another device saved, except for measurements changed here since. */
	mergeSaved: (name: string, saved: SpecValues) => void;
};

export const EMPTY_BENCH: Bench = { name: '', values: SPEC_DEFAULTS, link: null };

export const SPEC_STORAGE_KEY = 'mekcalc-spec';

export const useSpec = create<SpecState>()(
	persist(
		(set, get) => ({
			...EMPTY_BENCH,
			ready: false,
			setValue: (key, value) => set((state) => ({ values: { ...state.values, [key]: value } })),
			reset: (keys) =>
				set((state) => ({
					values: {
						...state.values,
						...Object.fromEntries(keys.map((key) => [key, SPEC_DEFAULTS[key]])),
					},
				})),
			load: (bench) => {
				const { name, values, link } = get();

				set(bench);

				return { name, values, link };
			},
			mergeSaved: (name, saved) =>
				set(({ link, values }) => {
					if (!link) {
						return {};
					}

					const merged = { ...values };

					for (const key of SPEC_KEYS) {
						if (values[key] === link.saved[key]) {
							merged[key] = saved[key];
						}
					}

					return { name, values: merged, link: { ...link, saved } };
				}),
		}),
		{
			name: SPEC_STORAGE_KEY,
			version: 1,
			storage: createJSONStorage(() => localStorage),
			partialize: ({ name, values, link }): Bench => ({ name, values, link }),
			merge: (persisted, current) => {
				const stored = persisted as Partial<Bench> | undefined;

				return {
					...current,
					name: stored?.name ?? '',
					values: { ...SPEC_DEFAULTS, ...stored?.values },
					link: stored?.link
						? { ...stored.link, saved: { ...SPEC_DEFAULTS, ...stored.link.saved } }
						: null,
					ready: true,
				};
			},
			// The server renders the defaults, so stored values are applied after hydration.
			skipHydration: true,
		},
	),
);

export const sameValues = (a: SpecValues, b: SpecValues) =>
	SPEC_KEYS.every((key) => a[key] === b[key]);

export const isPristine = (values: SpecValues) => sameValues(values, SPEC_DEFAULTS);

/** Gasket volume of one cylinder, which the compression calculators pick up. */
export const gasketVolumeOf = (values: SpecValues) =>
	derive([values.gasketBore, values.gasketThickness], cylinderVolume);

/** Unswept volume added up from the chamber, gasket, deck and piston, once those are known. */
export function unsweptFromParts(values: SpecValues): number | null {
	const deckVolume =
		values.deckClearance === 0 ? 0 : derive([values.bore, values.deckClearance], cylinderVolume);
	const total = derive(
		[values.chamberVolume, gasketVolumeOf(values), deckVolume, values.pistonDome],
		unsweptVolumeFromParts,
	);

	return total !== null && total > 0 ? total : null;
}

/** Fills measurements that were left empty but follow from others. A typed value always wins. */
export function resolveSpec(values: SpecValues): SpecValues {
	return { ...values, unsweptVolume: values.unsweptVolume ?? unsweptFromParts(values) };
}

/** The measurements to calculate with. */
export function useSpecValues() {
	const values = useSpec((state) => state.values);

	return useMemo(() => resolveSpec(values), [values]);
}
