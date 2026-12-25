import type { Metadata } from 'next';
import TopSpeed from '@/calculators/views/top-speed';
import { topSpeedCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: topSpeedCalculator.title };

export default function Page() {
	return <TopSpeed />;
}
