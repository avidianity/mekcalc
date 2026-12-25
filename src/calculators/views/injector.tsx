'use client';

import { injectorCalculator } from '@/calculators/definitions';
import { isComplete } from '@/calculators/records';
import CalculatorPage from '@/components/calculator/calculator-page';
import InjectorFigure from '@/components/figures/injector-figure';
import { useSpecValues } from '@/store/spec';

export default function Injector() {
	const values = useSpecValues();
	const { hp, injectors, maxIDC, bsfc } = values;
	const complete =
		isComplete(injectorCalculator.fields, values) &&
		hp !== null &&
		injectors !== null &&
		maxIDC !== null &&
		bsfc !== null;

	return (
		<CalculatorPage
			definition={injectorCalculator}
			figure={
				complete ? (
					<InjectorFigure hp={hp} injectors={injectors} dutyCycle={maxIDC} bsfc={bsfc} />
				) : (
					<p className='max-w-prose text-muted-foreground'>
						Enter the target power, number of injectors, duty cycle and fuel consumption to see the
						size each injector needs.
					</p>
				)
			}
		/>
	);
}
