import type { Metadata } from 'next';
import DynamicCompression from '@/calculators/views/dynamic-compression';
import { dynamicCompressionCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: dynamicCompressionCalculator.title };

export default function Page() {
	return <DynamicCompression />;
}
