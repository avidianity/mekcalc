'use client';

import { camTimingCalculator } from '@/calculators/definitions';
import CalculatorPage from '@/components/calculator/calculator-page';
import SpecField from '@/components/calculator/spec-field';
import DegreeWheel from '@/components/figures/degree-wheel';
import { cn } from '@/lib/utils';
import { useSpecValues } from '@/store/spec';

const [ivo, ivc, evo, evc] = camTimingCalculator.fields;

const VALVES = [
	{ name: 'Intake', swatch: 'bg-blue', fields: [ivo, ivc] },
	{ name: 'Exhaust', swatch: 'bg-bronze', fields: [evo, evc] },
];

export default function CamTiming() {
	const values = useSpecValues();

	return (
		<CalculatorPage definition={camTimingCalculator} figure={<DegreeWheel values={values} />}>
			<div className='grid gap-8 sm:grid-cols-2 lg:grid-cols-1'>
				{VALVES.map(({ name, swatch, fields }) => (
					<fieldset key={name} className='min-w-0'>
						<legend className='mb-3 flex items-center gap-2 text-base font-bold'>
							<span className={cn('h-2.5 w-6', swatch)} aria-hidden />
							{name}
						</legend>
						<div className='grid gap-4'>
							{fields.map((field) => (
								<SpecField key={field.key} field={field} />
							))}
						</div>
					</fieldset>
				))}
			</div>
			<p className='mt-5 text-sm text-muted-foreground'>
				Use the ± button when an event falls on the other side of dead center.
			</p>
		</CalculatorPage>
	);
}
