import type { Metadata } from 'next';
import PistonSpeed from '@/calculators/views/piston-speed';
import { pistonSpeedCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: pistonSpeedCalculator.title };

export default function Page() {
	return <PistonSpeed />;
}
