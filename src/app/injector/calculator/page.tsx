import type { Metadata } from 'next';
import Injector from '@/calculators/views/injector';
import { injectorCalculator } from '@/calculators/definitions';

export const metadata: Metadata = { title: injectorCalculator.title };

export default function Page() {
	return <Injector />;
}
