import { axisTicks } from '@/components/figures/axis-ticks';
import Figure from '@/components/figures/figure';
import {
	MAX_PISTON_ACCELERATION,
	meanPistonSpeed,
	peakPistonSpeed,
	pistonSpeedAt,
	rpmAtPistonAcceleration,
} from '@/lib/formulas';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

const LEFT = 36;
const RIGHT = 348;
const TOP = 24;
const BOTTOM = 206;
const HALF_TURN = Array.from({ length: 181 }, (_, angle) => angle);
const TEXT = 'figure-text sm:text-[9px]';
const TEXT_MUTED = 'figure-text-muted sm:text-[9px]';

type Props = {
	stroke: number | null;
	rodLength: number | null;
	rpm: number | null;
};

export default function PistonSpeedFigure({ stroke, rodLength, rpm }: Props) {
	if (!stroke || !rodLength || stroke < 0 || rodLength < 0) {
		return (
			<p className='max-w-prose text-muted-foreground'>
				Enter the stroke and connecting rod length to find the safe RPM. Add the engine speed to
				plot piston speed through the stroke.
			</p>
		);
	}

	if (rodLength <= stroke / 2) {
		return (
			<p className='max-w-prose font-medium text-dimension'>
				A {rodLength} mm rod is too short for a {stroke} mm stroke. Check that the rod length is
				measured center to center.
			</p>
		);
	}

	const engineSpeed = rpm && rpm > 0 ? rpm : null;

	return (
		<div className='grid max-w-2xl gap-8'>
			<SafeSpeedBar rpm={engineSpeed} safeRpm={rpmAtPistonAcceleration(stroke, rodLength)} />
			{engineSpeed ? (
				<SpeedCurve stroke={stroke} rodLength={rodLength} rpm={engineSpeed} />
			) : (
				<p className='text-muted-foreground'>
					Enter the engine speed to plot piston speed through the stroke.
				</p>
			)}
		</div>
	);
}

function SafeSpeedBar({ rpm, safeRpm }: { rpm: number | null; safeRpm: number }) {
	const scale = Math.max(rpm ?? 0, safeRpm) * 1.12;
	const safePosition = (safeRpm / scale) * 100;
	const over = rpm !== null && rpm > safeRpm;
	const margin = rpm === null ? null : formatNumber(Math.abs(safeRpm - rpm));

	return (
		<div>
			{rpm === null ? null : (
				<p className={cn('font-semibold', over && 'text-dimension')}>
					{formatNumber(rpm)} rpm is {margin} rpm {over ? 'over' : 'under'} the safe limit.
				</p>
			)}
			<div aria-hidden className='mt-3'>
				<div className='relative h-7 rounded-sm bg-muted'>
					{rpm === null ? null : (
						<div
							className={cn('h-full rounded-l-sm', over ? 'bg-destructive' : 'bg-blue')}
							style={{ width: `${(rpm / scale) * 100}%` }}
						/>
					)}
					<div
						className='absolute -bottom-2 -top-1 w-[3px] -translate-x-1/2 bg-foreground'
						style={{ left: `${safePosition}%` }}
					/>
				</div>
				<div className='relative mt-2.5 h-5 text-sm font-semibold tabular-nums'>
					<span
						className={cn(
							'absolute whitespace-nowrap',
							safePosition > 50 ? '-translate-x-full' : 'translate-x-0',
						)}
						style={{ left: `${safePosition}%` }}
					>
						Safe limit {formatNumber(safeRpm)} rpm
					</span>
				</div>
			</div>
			<p className='mt-2 max-w-prose text-sm text-muted-foreground'>
				Safe RPM is the engine speed where piston acceleration reaches{' '}
				{formatNumber(MAX_PISTON_ACCELERATION)} g at top dead center. Cast pistons and stock rods
				may need a lower limit.
			</p>
		</div>
	);
}

function SpeedCurve({
	stroke,
	rodLength,
	rpm,
}: {
	stroke: number;
	rodLength: number;
	rpm: number;
}) {
	const speeds = HALF_TURN.map((angle) => pistonSpeedAt(angle, stroke, rodLength, rpm));
	const peakAngle = speeds.indexOf(Math.max(...speeds));
	const peak = peakPistonSpeed(stroke, rodLength, rpm);
	const mean = meanPistonSpeed(stroke, rpm);
	const ceiling = Math.max(...speeds) * 1.16;

	const x = (angle: number) => LEFT + (angle / 180) * (RIGHT - LEFT);
	const y = (speed: number) => BOTTOM - (speed / ceiling) * (BOTTOM - TOP);

	const curve = speeds
		.map(
			(speed, angle) => `${angle === 0 ? 'M' : 'L'}${x(angle).toFixed(1)} ${y(speed).toFixed(1)}`,
		)
		.join('');
	const peakLabel = `Peak ${formatNumber(peak, 1)} m/s at ${peakAngle}°`;

	return (
		<Figure
			title={`Piston speed from top to bottom dead center. ${peakLabel}, mean ${formatNumber(mean, 1)} m/s.`}
			viewBox='0 0 360 250'
			caption='Piston speed over one downstroke. The rod angle moves the peak ahead of mid-stroke.'
		>
			<text x={LEFT - 6} y={12} textAnchor='end' className={TEXT_MUTED}>
				m/s
			</text>
			{axisTicks(ceiling).map((tick) => (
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
			{[0, 45, 90, 135, 180].map((angle) => (
				<text
					key={angle}
					x={x(angle)}
					y={BOTTOM + 17}
					textAnchor={angle === 180 ? 'end' : 'middle'}
					className={TEXT_MUTED}
				>
					{angle}°
				</text>
			))}
			<text x={(LEFT + RIGHT) / 2} y={BOTTOM + 36} textAnchor='middle' className={TEXT_MUTED}>
				Crank degrees after TDC
			</text>

			<path d={`${curve}Z`} className='fill-blue/15' />
			<path
				d={curve}
				className='fill-none stroke-blue'
				strokeWidth={3}
				strokeLinejoin='round'
				vectorEffect='non-scaling-stroke'
			/>
			<line
				x1={LEFT}
				x2={RIGHT}
				y1={y(mean)}
				y2={y(mean)}
				className='stroke-foreground'
				strokeWidth={1.5}
				strokeDasharray='6 4'
				vectorEffect='non-scaling-stroke'
			/>
			<text
				x={RIGHT}
				y={y(mean) - 6}
				textAnchor='end'
				className={cn(TEXT, 'stroke-background')}
				strokeWidth={4}
				strokeLinejoin='round'
				style={{ paintOrder: 'stroke' }}
			>
				Mean {formatNumber(mean, 1)}
			</text>
			<circle
				cx={x(peakAngle)}
				cy={y(speeds[peakAngle])}
				r={4.5}
				className='fill-blue stroke-background'
				strokeWidth={2}
			/>
			<text
				x={x(peakAngle)}
				y={y(speeds[peakAngle]) - 10}
				textAnchor='middle'
				className={cn(TEXT, 'fill-blue')}
			>
				{peakLabel}
			</text>
		</Figure>
	);
}
