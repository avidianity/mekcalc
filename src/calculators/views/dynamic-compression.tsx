'use client';

import { dynamicCompressionCalculator } from '@/calculators/definitions';
import CalculatorPage from '@/components/calculator/calculator-page';
import CompressionSwitcher from '@/components/calculator/compression-switcher';
import CylinderFigure from '@/components/figures/cylinder-figure';
import { useSpecValues } from '@/store/spec';

export default function DynamicCompression() {
	const { bore, stroke, cylinders, unsweptVolume, ivcAngle } = useSpecValues();

	return (
		<CalculatorPage
			definition={dynamicCompressionCalculator}
			switcher={<CompressionSwitcher />}
			figure={
				<CylinderFigure
					bore={bore}
					stroke={stroke}
					cylinders={cylinders}
					unsweptVolume={unsweptVolume}
					ivcAngle={ivcAngle}
				/>
			}
		/>
	);
}
