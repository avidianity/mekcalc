import type { GearResult } from '@/calculators/gears';
import { gearColor } from '@/components/figures/gearing-chart';
import { roadSpeed } from '@/lib/formulas';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

/** Tenths of the maximum RPM, highest first to match the chart above it. */
const TENTHS = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

type Props = {
	gears: readonly GearResult[];
	maximumRPM: number;
	circumference: number;
};

export default function SpeedTable({ gears, maximumRPM, circumference }: Props) {
	return (
		<table className='type-narrow w-full table-fixed border-collapse text-right'>
			<caption className='pb-2 text-left text-base font-bold [font-stretch:100%]'>
				Speed in km/h
			</caption>
			<thead>
				<tr className='text-sm'>
					<th scope='col' className='w-[3.75rem] py-2 pl-2 text-left font-semibold'>
						rpm
					</th>
					{gears.map(({ label }) => (
						<th
							key={label}
							scope='col'
							className='border-b-4 px-2 py-2 font-semibold'
							style={{ borderColor: gearColor(label) }}
						>
							{label}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{TENTHS.map((tenth) => {
					const rpm = (maximumRPM * tenth) / 10;
					const isMaximum = tenth === 10;

					return (
						<tr
							key={tenth}
							className={cn(
								'border-b',
								isMaximum && 'bg-primary font-bold text-primary-foreground',
							)}
						>
							<th
								scope='row'
								className={cn('py-2 pl-2 text-left', isMaximum ? 'font-bold' : 'font-medium')}
							>
								{formatNumber(rpm)}
							</th>
							{gears.map(({ label, totalRatio }) => (
								<td key={label} className='px-2 py-2'>
									{formatNumber(roadSpeed(rpm, totalRatio, circumference))}
								</td>
							))}
						</tr>
					);
				})}
			</tbody>
		</table>
	);
}
