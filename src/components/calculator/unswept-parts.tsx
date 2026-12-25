'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { gasketCalculator } from '@/calculators/definitions';
import type { FieldDefinition } from '@/calculators/types';
import { ReadoutValue } from '@/components/calculator/readouts';
import SpecField from '@/components/calculator/spec-field';
import { formatNumber } from '@/lib/format';
import { gasketVolumeOf, unsweptFromParts, useSpec } from '@/store/spec';

/** Adds up the unswept volume from what can be measured, taking the gasket from its calculator. */
export default function UnsweptParts({ parts }: { parts: readonly FieldDefinition[] }) {
	const values = useSpec((state) => state.values);
	const setValue = useSpec((state) => state.setValue);
	const gasketVolume = formatNumber(gasketVolumeOf(values), 2);
	const total = formatNumber(unsweptFromParts(values), 2);
	const typed = values.unsweptVolume;

	return (
		<details className='group rounded-md border'>
			<summary className='flex min-h-12 cursor-pointer items-center gap-2 px-3 text-sm font-semibold [&::-webkit-details-marker]:hidden'>
				<ChevronDown aria-hidden className='size-4 -rotate-90 group-open:rotate-0' />
				Add it up from parts
				{total ? <ReadoutValue value={total} unit='cc' className='ml-auto' /> : null}
			</summary>
			<div className='grid gap-5 border-t p-3'>
				{parts.map((field) => (
					<SpecField key={field.spec} field={field} />
				))}
				<div className='flex items-center justify-between gap-3 text-sm'>
					<span className='font-semibold'>{gasketCalculator.title}</span>
					<Link
						href={gasketCalculator.href}
						className='flex min-h-11 items-center font-semibold text-blue underline underline-offset-4'
					>
						{gasketVolume ? `${gasketVolume} cc` : 'Measure the gasket'}
					</Link>
				</div>
				{total && typed !== null ? (
					<button
						type='button'
						onClick={() => setValue('unsweptVolume', null)}
						className='min-h-11 text-left text-sm font-semibold text-blue underline underline-offset-4'
					>
						Use {total} cc instead of the {typed} cc you typed
					</button>
				) : null}
			</div>
		</details>
	);
}
