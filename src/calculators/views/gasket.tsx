'use client';

import Link from 'next/link';
import { gasketCalculator, staticCompressionCalculator } from '@/calculators/definitions';
import CalculatorPage from '@/components/calculator/calculator-page';
import GasketFigure from '@/components/figures/gasket-figure';
import { useSpecValues } from '@/store/spec';

export default function Gasket() {
	const { gasketBore, gasketThickness } = useSpecValues();

	return (
		<CalculatorPage
			definition={gasketCalculator}
			figure={<GasketFigure bore={gasketBore} thickness={gasketThickness} />}
			note={
				<>
					The{' '}
					<Link
						href={staticCompressionCalculator.href}
						className='font-semibold text-blue underline underline-offset-4'
					>
						compression ratio
					</Link>{' '}
					adds this to the chamber volume.
				</>
			}
		/>
	);
}
