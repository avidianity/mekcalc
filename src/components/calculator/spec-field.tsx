'use client';

import NumberField from '@/components/calculator/number-field';
import { fieldError } from '@/calculators/records';
import type { FieldDefinition } from '@/calculators/types';
import { formatNumber } from '@/lib/format';
import { resolveSpec, useSpec } from '@/store/spec';

type Props = {
	field: FieldDefinition;
	hideLabel?: boolean;
	className?: string;
};

/** A number field bound to the shared engine spec. */
export default function SpecField({ field, hideLabel, className }: Props) {
	const { spec, label, unit, hint, min, suggestion } = field;
	const value = useSpec((state) => state.values[spec]);
	const suggested = useSpec((state) => (suggestion ? state.values[suggestion.from] : null));
	const implied = useSpec((state) => (value === null ? resolveSpec(state.values)[spec] : null));
	const setValue = useSpec((state) => state.setValue);

	return (
		<div className={className}>
			<NumberField
				label={label}
				unit={unit}
				hint={implied === null ? hint : 'Added up from parts. Type a value to use that instead.'}
				placeholder={formatNumber(implied, 2) ?? undefined}
				error={fieldError(field, value)}
				signed={min < 0}
				hideLabel={hideLabel}
				value={value}
				onChange={(next) => setValue(spec, next)}
			/>
			{suggestion && suggested !== null && suggested !== value ? (
				<button
					type='button'
					onClick={() => setValue(spec, suggested)}
					className='mt-1 min-h-9 rounded-sm text-left text-sm font-semibold text-blue underline underline-offset-4'
				>
					Use {suggested} {suggestion.label}
				</button>
			) : null}
		</div>
	);
}
