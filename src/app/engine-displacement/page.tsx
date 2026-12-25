import type { Metadata } from 'next';
import Displacement from '@/calculators/views/displacement';
import { displacementCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: displacementCalculator.title };

export default function Page() {
	return <Displacement />;
}
