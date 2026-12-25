'use client';

import { pistonSpeedCalculator } from '@/calculators/definitions';
import CalculatorPage from '@/components/calculator/calculator-page';
import PistonSpeedFigure from '@/components/figures/piston-speed-figure';
import { useSpecValues } from '@/store/spec';

export default function PistonSpeed() {
	const { stroke, rodLength, pistonRpm } = useSpecValues();

	return (
		<CalculatorPage
			definition={pistonSpeedCalculator}
			figure={<PistonSpeedFigure stroke={stroke} rodLength={rodLength} rpm={pistonRpm} />}
		/>
	);
}
