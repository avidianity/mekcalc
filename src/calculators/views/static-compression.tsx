'use client';

import { staticCompressionCalculator } from '@/calculators/definitions';
import CalculatorPage from '@/components/calculator/calculator-page';
import CompressionSwitcher from '@/components/calculator/compression-switcher';
import CylinderFigure from '@/components/figures/cylinder-figure';
import { useSpecValues } from '@/store/spec';

export default function StaticCompression() {
	const { bore, stroke, cylinders, unsweptVolume } = useSpecValues();

	return (
		<CalculatorPage
			definition={staticCompressionCalculator}
			switcher={<CompressionSwitcher />}
			figure={
				<CylinderFigure
					bore={bore}
					stroke={stroke}
					cylinders={cylinders}
					unsweptVolume={unsweptVolume}
				/>
			}
		/>
	);
}
