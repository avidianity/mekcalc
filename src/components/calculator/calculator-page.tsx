'use client';

import { RotateCcw } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { CalculatorDefinition } from '@/calculators/types';
import Readouts from '@/components/calculator/readouts';
import SpecField from '@/components/calculator/spec-field';
import UnsweptParts from '@/components/calculator/unswept-parts';
import { undoLoad } from '@/components/engine/use-bench';
import { Button } from '@/components/ui/button';
import { SPEC_DEFAULTS, useSpec, useSpecValues } from '@/store/spec';

type Props = {
	definition: CalculatorDefinition;
	/** The drawing or chart that explains the result. */
	figure: ReactNode;
	/** Shown beside the title, for example links between related calculators. */
	switcher?: ReactNode;
	/** Shown below the measurements, for example where the result is used next. */
	note?: ReactNode;
	/** Replaces the default single column of fields. */
	children?: ReactNode;
};

function ClearButton({ definition: { fields, parts = [] } }: { definition: CalculatorDefinition }) {
	const values = useSpec((state) => state.values);
	const keys = [...fields, ...parts].map(({ spec }) => spec);

	const clear = () => {
		const { name, values: previous, link, reset } = useSpec.getState();

		reset(keys);
		toast('Cleared here and in every calculator that uses these', {
			action: undoLoad({ name, values: previous, link }),
		});
	};

	return (
		<Button
			variant='ghost'
			className='-ml-3 mt-4 justify-self-start px-3 text-muted-foreground'
			onClick={clear}
			disabled={keys.every((key) => values[key] === SPEC_DEFAULTS[key])}
		>
			<RotateCcw />
			Clear these measurements
		</Button>
	);
}

/**
 * Results stay pinned to the top on a phone, so they remain visible above the keyboard.
 * On a wide screen the measurements sit left and the results and figure sit right.
 */
export default function CalculatorPage({ definition, figure, switcher, note, children }: Props) {
	const values = useSpecValues();
	const { fields, parts, summarize, title } = definition;

	return (
		<main className='mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:pt-8'>
			<div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-3'>
				<h1 className='type-cast text-xl sm:text-2xl'>{title}</h1>
				{switcher}
			</div>
			<div className='mt-4 grid gap-6 lg:mt-8 lg:grid-cols-[23rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8'>
				<section
					aria-label='Results'
					className='sticky top-0 z-10 -mx-4 border-b bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:p-0'
				>
					<Readouts readouts={summarize(values)} />
				</section>
				<section
					aria-label='Measurements'
					className='lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start lg:rounded-lg lg:bg-card lg:p-6'
				>
					{children ?? (
						<div className='grid gap-5'>
							{fields.map((field) => (
								<Fragment key={field.key}>
									<SpecField field={field} />
									{parts && field.spec === 'unsweptVolume' ? <UnsweptParts parts={parts} /> : null}
								</Fragment>
							))}
						</div>
					)}
					{note ? <p className='mt-5 text-sm text-muted-foreground'>{note}</p> : null}
					<ClearButton definition={definition} />
				</section>
				<section aria-label='Figure' className='min-w-0'>
					{figure}
				</section>
			</div>
		</main>
	);
}
