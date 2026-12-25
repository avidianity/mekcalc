import type { Metadata } from 'next';
import StaticCompression from '@/calculators/views/static-compression';
import { staticCompressionCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: staticCompressionCalculator.title };

export default function Page() {
	return <StaticCompression />;
}
