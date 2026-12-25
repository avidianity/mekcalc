'use client';

import { topSpeedCalculator } from '@/calculators/definitions';
import { type GearResult, GEARS, gearingFor } from '@/calculators/gears';
import { fieldError } from '@/calculators/records';
import CalculatorPage from '@/components/calculator/calculator-page';
import GearFields from '@/components/calculator/gear-fields';
import SpeedTable from '@/components/calculator/speed-table';
import GearingChart, { type Shift } from '@/components/figures/gearing-chart';
import { formatNumber } from '@/lib/format';
import { type SpecKey, type SpecValues, useSpecValues } from '@/store/spec';

const GEAR_KEYS = new Set<SpecKey>(GEARS.flatMap(({ driven, drive }) => [driven, drive]));
const DRIVETRAIN_FIELDS = topSpeedCalculator.fields.filter(({ spec }) => !GEAR_KEYS.has(spec));
const listFormat = new Intl.ListFormat('en', { type: 'conjunction' });

/** Measurements the chart still needs. One complete gear is enough to draw it. */
function missingFor(values: SpecValues) {
	const missing = DRIVETRAIN_FIELDS.filter((field) => {
		const value = values[field.spec];

		return value === null || fieldError(field, value) !== null;
	}).map(({ label }) => label.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase()));

	const hasGear = GEARS.some(
		({ driven, drive }) => (values[driven] ?? 0) > 0 && (values[drive] ?? 0) > 0,
	);

	return hasGear ? missing : [...missing, 'the teeth of at least one gear'];
}

function shiftsFor(gears: readonly GearResult[], maximumRPM: number): Shift[] {
	return gears.slice(1).map((to, index) => {
		const from = gears[index];

		return { from, to, rpm: (maximumRPM * to.totalRatio) / from.totalRatio };
	});
}

function UpshiftTable({ shifts, maximumRPM }: { shifts: readonly Shift[]; maximumRPM: number }) {
	return (
		<table className='w-full border-collapse text-right tabular-nums'>
			<caption className='pb-2 text-left text-base font-bold'>RPM after each upshift</caption>
			<thead>
				<tr className='border-b-4 text-sm'>
					<th scope='col' className='py-2 text-left font-semibold'>
						Upshift
					</th>
					<th scope='col' className='py-2 font-semibold'>
						Lands at
					</th>
					<th scope='col' className='py-2 font-semibold'>
						Drop
					</th>
				</tr>
			</thead>
			<tbody>
				{shifts.map(({ from, to, rpm }) => (
					<tr key={to.label} className='border-b'>
						<th scope='row' className='py-2 text-left font-medium'>
							{from.label} to {to.label}
						</th>
						{rpm < maximumRPM ? (
							<>
								<td className='py-2 font-bold'>{formatNumber(rpm)}</td>
								<td className='py-2 text-muted-foreground'>{formatNumber(maximumRPM - rpm)}</td>
							</>
						) : (
							<td colSpan={2} className='py-2 pl-4 text-sm font-medium text-dimension'>
								{to.label} is not taller than {from.label}. Check the teeth.
							</td>
						)}
					</tr>
				))}
			</tbody>
		</table>
	);
}

function Gearing() {
	const values = useSpecValues();
	const missing = missingFor(values);
	const { maximumRPM } = values;
	const { circumference, gears: allGears } = gearingFor(values);
	const gears = allGears.filter(({ topSpeed }) => topSpeed > 0);

	if (missing.length > 0 || maximumRPM === null || circumference === null || gears.length === 0) {
		return (
			<div className='grid min-h-56 content-center rounded-lg border border-dashed border-input p-6'>
				<p className='max-w-prose text-base'>
					To draw the speed chart, enter {listFormat.format(missing)}.
				</p>
			</div>
		);
	}

	const shifts = shiftsFor(gears, maximumRPM);

	return (
		<div className='grid gap-10'>
			<GearingChart gears={gears} shifts={shifts} maximumRPM={maximumRPM} />
			{shifts.length > 0 ? <UpshiftTable shifts={shifts} maximumRPM={maximumRPM} /> : null}
			<SpeedTable gears={gears} maximumRPM={maximumRPM} circumference={circumference} />
		</div>
	);
}

export default function TopSpeed() {
	return (
		<CalculatorPage definition={topSpeedCalculator} figure={<Gearing />}>
			<GearFields />
		</CalculatorPage>
	);
}
