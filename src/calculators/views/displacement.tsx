'use client';

import { displacementCalculator } from '@/calculators/definitions';
import CalculatorPage from '@/components/calculator/calculator-page';
import CylinderFigure from '@/components/figures/cylinder-figure';
import { useSpecValues } from '@/store/spec';

export default function Displacement() {
	const { bore, stroke, cylinders } = useSpecValues();

	return (
		<CalculatorPage
			definition={displacementCalculator}
			figure={<CylinderFigure bore={bore} stroke={stroke} cylinders={cylinders} />}
		/>
	);
}
