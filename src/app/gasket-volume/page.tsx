import type { Metadata } from 'next';
import Gasket from '@/calculators/views/gasket';
import { gasketCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: gasketCalculator.title };

export default function Page() {
	return <Gasket />;
}
