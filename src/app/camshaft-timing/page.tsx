import type { Metadata } from 'next';
import CamTiming from '@/calculators/views/cam-timing';
import { camTimingCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: camTimingCalculator.title };

export default function Page() {
	return <CamTiming />;
}
