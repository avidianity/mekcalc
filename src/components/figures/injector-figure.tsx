import { axisTicks } from '@/components/figures/axis-ticks';
import Figure from '@/components/figures/figure';
import { injectorSize } from '@/lib/formulas';
import { formatNumber } from '@/lib/format';

const LEFT = 46;
const RIGHT = 348;
const TOP = 24;
const BOTTOM = 206;
const COMPARED_DUTY_CYCLES = [70, 80, 90, 100];
const TEXT_MUTED = 'figure-text-muted sm:text-[9px]';

type Props = {
	hp: number;
	injectors: number;
	/** Highest duty cycle, in percent. */
	dutyCycle: number;
	bsfc: number;
};

export default function InjectorFigure({ hp, injectors, dutyCycle, bsfc }: Props) {
	const target = injectorSize(hp, injectors, dutyCycle / 100, bsfc);
	const maxPower = hp * 1.5;
	const maxFlow = target * 1.5;

	const x = (power: number) => LEFT + (power / maxPower) * (RIGHT - LEFT);
	const y = (flow: number) => BOTTOM - (flow / maxFlow) * (BOTTOM - TOP);
	const targetLabel = `${formatNumber(target)} cc/min at ${hp.toLocaleString('en-US')} hp`;

	return (
		<div className='grid max-w-2xl gap-8'>
			<Figure
				title={`Injector size needed against power at ${dutyCycle}% duty cycle. ${targetLabel}.`}
				viewBox='0 0 360 250'
				caption={`Size of each injector as power rises, at ${dutyCycle}% duty cycle. Choose the next size up from your target.`}
			>
				<text x={2} y={12} className={TEXT_MUTED}>
					cc/min
				</text>
				{axisTicks(maxFlow).map((tick) => (
					<g key={tick}>
						<line
							x1={LEFT}
							x2={RIGHT}
							y1={y(tick)}
							y2={y(tick)}
							className='stroke-border'
							vectorEffect='non-scaling-stroke'
						/>
						<text x={LEFT - 6} y={y(tick) + 4} textAnchor='end' className={TEXT_MUTED}>
							{tick.toLocaleString('en-US')}
						</text>
					</g>
				))}
				{axisTicks(maxPower).map((tick) => (
					<text
						key={tick}
						x={x(tick)}
						y={BOTTOM + 17}
						textAnchor={x(tick) > RIGHT - 8 ? 'end' : 'middle'}
						className={TEXT_MUTED}
					>
						{tick.toLocaleString('en-US')}
					</text>
				))}
				<text x={(LEFT + RIGHT) / 2} y={BOTTOM + 36} textAnchor='middle' className={TEXT_MUTED}>
					Engine power, hp
				</text>

				<path
					d={`M${LEFT} ${y(target)}H${x(hp)}V${BOTTOM}`}
					className='figure-dimension'
					strokeDasharray='6 4'
					vectorEffect='non-scaling-stroke'
				/>
				<line
					x1={x(0)}
					y1={y(0)}
					x2={x(maxPower)}
					y2={y(maxFlow)}
					className='stroke-blue'
					strokeWidth={3}
					strokeLinecap='round'
					vectorEffect='non-scaling-stroke'
				/>
				<circle
					cx={x(hp)}
					cy={y(target)}
					r={5}
					className='fill-dimension stroke-background'
					strokeWidth={2}
				/>
				<text
					x={x(hp) - 8}
					y={y(target) - 9}
					textAnchor='end'
					className='figure-text stroke-background sm:text-[9px]'
					strokeWidth={4}
					strokeLinejoin='round'
					style={{ paintOrder: 'stroke' }}
				>
					{targetLabel}
				</text>
			</Figure>

			<table className='w-full max-w-md table-fixed text-left tabular-nums'>
				<caption className='mb-2 text-left text-sm font-semibold'>
					Size per injector at other duty cycles, in cc/min
				</caption>
				<thead>
					<tr className='border-b border-input text-sm text-muted-foreground'>
						{COMPARED_DUTY_CYCLES.map((duty) => (
							<th key={duty} scope='col' className='py-1.5 font-medium'>
								{duty}%
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					<tr className='text-lg font-semibold'>
						{COMPARED_DUTY_CYCLES.map((duty) => (
							<td key={duty} className='py-1.5'>
								{formatNumber(injectorSize(hp, injectors, duty / 100, bsfc))}
							</td>
						))}
					</tr>
				</tbody>
			</table>
			<p className='-mt-5 max-w-prose text-sm text-muted-foreground'>
				At 100% the injector never closes, so there is nothing left for a richer mixture or a colder
				day.
			</p>
		</div>
	);
}
