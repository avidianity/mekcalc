'use client';

import Link from 'next/link';
import { calculators, staticCompressionCalculator } from '@/calculators/definitions';
import type { CalculatorDefinition } from '@/calculators/types';
import { ReadoutValue } from '@/components/calculator/readouts';
import SpecField from '@/components/calculator/spec-field';
import { type SpecValues, useSpecValues } from '@/store/spec';

const listFormat = new Intl.ListFormat('en', { type: 'conjunction' });
const MAX_LISTED = 3;

function missingMeasurements({ fields }: CalculatorDefinition, values: SpecValues) {
	const missing = fields
		.filter(({ spec, optional }) => !optional && values[spec] === null)
		.map(({ label }) => label.toLowerCase());

	return missing.length > MAX_LISTED
		? `Needs ${missing.length} measurements`
		: `Needs ${listFormat.format(missing)}`;
}

/** Everything known about the engine on the bench, with a way into each calculator. */
export default function EngineSheet() {
	const values = useSpecValues();

	return (
		<main className='mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:pt-8'>
			<div className='grid gap-8 lg:grid-cols-[23rem_minmax(0,1fr)] lg:gap-x-12'>
				<section
					aria-labelledby='engine-heading'
					className='lg:self-start lg:rounded-lg lg:bg-card lg:p-6'
				>
					<h1 id='engine-heading' className='type-cast text-xl sm:text-2xl'>
						Your engine
					</h1>
					<p className='mt-1 text-sm text-muted-foreground'>
						Enter a measurement once and every calculator uses it.
					</p>
					<div className='mt-5 grid grid-cols-2 items-start gap-x-3 gap-y-5'>
						{staticCompressionCalculator.fields.map((field) => (
							<SpecField key={field.key} field={field} />
						))}
					</div>
				</section>
				<section aria-label='Results'>
					<ul className='border-t-2 border-foreground'>
						{calculators.map((calculator) => {
							const [headline] = calculator.summarize(values);
							const detail =
								headline.value === null
									? missingMeasurements(calculator, values)
									: calculator.title.toLowerCase().includes(headline.label.toLowerCase())
										? null
										: headline.label;

							return (
								<li key={calculator.id} className='border-b'>
									<Link
										href={calculator.href}
										className='grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-1 py-2.5 transition-colors hover:bg-accent sm:px-3 lg:min-h-[4.75rem]'
									>
										<span>
											<span className='block font-semibold lg:text-lg'>{calculator.title}</span>
											{detail ? (
												<span className='block text-sm text-muted-foreground'>{detail}</span>
											) : null}
										</span>
										{headline.value === null ? null : (
											<ReadoutValue
												value={headline.value}
												unit={headline.unit}
												className='text-2xl sm:text-3xl lg:text-4xl'
											/>
										)}
									</Link>
								</li>
							);
						})}
					</ul>
				</section>
			</div>
		</main>
	);
}
