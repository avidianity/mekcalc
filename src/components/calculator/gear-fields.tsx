'use client';

import { Fragment, type ReactNode } from 'react';
import { topSpeedCalculator } from '@/calculators/definitions';
import { GEARS } from '@/calculators/gears';
import SpecField from '@/components/calculator/spec-field';
import { derive } from '@/lib/formulas';
import { formatNumber } from '@/lib/format';
import { type SpecKey, useSpecValues } from '@/store/spec';

const TIRE = [
	{ spec: 'tireWidth', separator: '/' },
	{ spec: 'tireAspectRatio', separator: '-' },
	{ spec: 'rimSize', separator: null },
] as const;

function fieldFor(spec: SpecKey) {
	const field = topSpeedCalculator.fields.find((candidate) => candidate.spec === spec);

	if (!field) {
		throw new Error(`The top speed calculator has no field for ${spec}.`);
	}

	return field;
}

function FieldGroup({
	legend,
	hint,
	children,
}: {
	legend: string;
	hint?: string;
	children: ReactNode;
}) {
	return (
		<fieldset className='min-w-0'>
			<legend className='mb-3 text-base font-bold'>{legend}</legend>
			{hint ? <p className='-mt-2 mb-3 text-sm text-muted-foreground'>{hint}</p> : null}
			{children}
		</fieldset>
	);
}

/** Everything between the crankshaft and the road, grouped the way it sits on the bike. */
export default function GearFields() {
	const values = useSpecValues();

	return (
		<div className='grid gap-8'>
			<FieldGroup legend='Engine'>
				<div className='grid gap-5'>
					<SpecField field={fieldFor('maximumRPM')} />
					<SpecField field={fieldFor('primaryDriveRatio')} />
				</div>
			</FieldGroup>

			<FieldGroup
				legend='Gearbox'
				hint='Count the teeth on each pair. Leave gears you do not have empty.'
			>
				<div className='grid grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)_3.25rem] items-start gap-x-3 gap-y-2'>
					<div aria-hidden className='contents text-sm text-muted-foreground'>
						<span>Gear</span>
						<span>Driven</span>
						<span>Drive</span>
						<span className='text-right'>Ratio</span>
					</div>
					{GEARS.map(({ label, driven, drive }) => (
						<Fragment key={label}>
							<span aria-hidden className='flex h-12 items-center text-sm font-semibold'>
								{label}
							</span>
							<SpecField field={fieldFor(driven)} hideLabel />
							<SpecField field={fieldFor(drive)} hideLabel />
							<span className='type-narrow flex h-12 items-center justify-end font-semibold'>
								<span className='sr-only'>{label} gear ratio </span>
								{formatNumber(
									derive([values[driven], values[drive]], (a, b) => a / b),
									3,
								) ?? <span className='text-muted-foreground'>--</span>}
							</span>
						</Fragment>
					))}
				</div>
			</FieldGroup>

			<FieldGroup legend='Final drive'>
				<div className='grid grid-cols-2 gap-3'>
					<SpecField field={fieldFor('frontSprocket')} />
					<SpecField field={fieldFor('rearSprocket')} />
				</div>
			</FieldGroup>

			<FieldGroup legend='Tire' hint='Read it off the sidewall, for example 90/80-17.'>
				<div className='grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-x-1.5'>
					{TIRE.map(({ spec, separator }) => (
						<Fragment key={spec}>
							<SpecField
								field={fieldFor(spec)}
								className='[&_input]:pl-2.5 [&_input]:pr-1 [&_label]:whitespace-nowrap [&_span]:pr-2'
							/>
							{separator ? (
								<span
									aria-hidden
									className='mt-[1.625rem] flex h-12 items-center text-lg font-semibold text-muted-foreground'
								>
									{separator}
								</span>
							) : null}
						</Fragment>
					))}
				</div>
			</FieldGroup>
		</div>
	);
}
