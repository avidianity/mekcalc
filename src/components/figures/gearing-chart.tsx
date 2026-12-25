'use client';

import { axisTicks } from '@/components/figures/axis-ticks';
import { useEffect, useRef, useState } from 'react';
import { GEARS, type GearResult } from '@/calculators/gears';
import Figure from '@/components/figures/figure';
import { formatNumber } from '@/lib/format';

export type Shift = {
	from: GearResult;
	to: GearResult;
	/** RPM the engine lands at after shifting up at the maximum RPM. */
	rpm: number;
};

const HEAT_TINTS = ['straw', 'bronze', 'violet', 'blue'] as const;
const MARGIN = { top: 48, right: 22, bottom: 48, left: 54 };
const LABEL_WIDTH = 32;
const LABEL_HEIGHT = 17;
const WIDE = 560;

/** Color of a gear along the heat tints, fixed per gear so removing one never recolors the rest. */
export function gearColor(label: string) {
	const index = Math.max(
		GEARS.findIndex((gear) => gear.label === label),
		0,
	);
	const position = (index / (GEARS.length - 1)) * (HEAT_TINTS.length - 1);
	const start = Math.min(Math.floor(position), HEAT_TINTS.length - 2);
	const share = Math.round((1 - (position - start)) * 100);

	return `color-mix(in oklab, hsl(var(--${HEAT_TINTS[start]})) ${share}%, hsl(var(--${HEAT_TINTS[start + 1]})))`;
}

/** Places labels on the lowest row where they do not touch the previous one. */
function stackLabels(positions: number[]) {
	const rowEnds: number[] = [];

	return positions.map((x) => {
		const free = rowEnds.findIndex((end) => x - end >= LABEL_WIDTH);
		const row = free === -1 ? rowEnds.length : free;

		rowEnds[row] = x;

		return row;
	});
}

type Props = {
	gears: readonly GearResult[];
	shifts: readonly Shift[];
	maximumRPM: number;
};

export default function GearingChart({ gears, shifts, maximumRPM }: Props) {
	const container = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(720);

	// Drawing at the real width keeps the text the same size on a phone and on a desktop.
	useEffect(() => {
		if (!container.current) {
			return;
		}

		const observer = new ResizeObserver(([entry]) =>
			setWidth(Math.max(Math.round(entry.contentRect.width), 280)),
		);

		observer.observe(container.current);

		return () => observer.disconnect();
	}, []);

	const height = Math.round(Math.min(Math.max(width * 0.6, 300), 460));
	const bottom = height - MARGIN.bottom;
	const right = width - MARGIN.right;
	const fastest = Math.max(...gears.map(({ topSpeed }) => topSpeed));
	const x = (speed: number) => MARGIN.left + (speed / fastest) * (right - MARGIN.left);
	const y = (rpm: number) => bottom - (rpm / maximumRPM) * (bottom - MARGIN.top);

	const speedTicks = axisTicks(fastest, width >= WIDE ? 8 : 5);
	const rpmTicks = axisTicks(maximumRPM, 5).filter((rpm) => y(rpm) - MARGIN.top > LABEL_HEIGHT);
	const drops = shifts.filter(({ rpm }) => rpm < maximumRPM);

	const bySpeed = [...gears].sort((a, b) => a.topSpeed - b.topSpeed);
	const labelRows = stackLabels(bySpeed.map(({ topSpeed }) => x(topSpeed)));

	const summary = gears
		.map(({ label, topSpeed }) => `${label} ${formatNumber(topSpeed)} km/h`)
		.join(', ');

	return (
		<div ref={container}>
			<Figure
				title={`Speed against RPM for each gear. At ${formatNumber(maximumRPM)} rpm: ${summary}.`}
				viewBox={`0 0 ${width} ${height}`}
				caption={
					drops.length > 0
						? 'Heavy lines are the RPM range each gear uses when you shift at maximum RPM. Dashed lines are the drop into the next gear.'
						: undefined
				}
			>
				{rpmTicks.map((rpm) => (
					<g key={rpm}>
						<line
							x1={MARGIN.left}
							x2={right}
							y1={y(rpm)}
							y2={y(rpm)}
							className='figure-guide'
							opacity={rpm === 0 ? 1 : 0.4}
						/>
						<text
							x={MARGIN.left - 8}
							y={y(rpm)}
							dy='0.35em'
							textAnchor='end'
							className='figure-text-muted'
						>
							{formatNumber(rpm)}
						</text>
					</g>
				))}
				<line
					x1={MARGIN.left}
					x2={right}
					y1={MARGIN.top}
					y2={MARGIN.top}
					className='figure-dimension'
				/>
				<text
					x={MARGIN.left - 8}
					y={MARGIN.top}
					dy='0.35em'
					textAnchor='end'
					className='figure-text'
				>
					{formatNumber(maximumRPM)}
				</text>
				<text
					x={MARGIN.left - 8}
					y={MARGIN.top - 18}
					textAnchor='end'
					className='figure-text-muted'
				>
					rpm
				</text>

				{speedTicks.map((speed) => (
					<g key={speed}>
						<line
							x1={x(speed)}
							x2={x(speed)}
							y1={bottom}
							y2={bottom + 5}
							className='figure-guide'
						/>
						<text x={x(speed)} y={bottom + 20} textAnchor='middle' className='figure-text-muted'>
							{formatNumber(speed)}
						</text>
					</g>
				))}
				<text x={right} y={height - 8} textAnchor='end' className='figure-text-muted'>
					km/h
				</text>

				{drops.map(({ from, to, rpm }) => (
					<line
						key={to.label}
						x1={x(from.topSpeed)}
						x2={x(from.topSpeed)}
						y1={y(maximumRPM)}
						y2={y(rpm)}
						className='figure-guide'
						strokeDasharray='4 4'
					/>
				))}

				{gears.map(({ label, topSpeed }) => {
					const entryRPM = drops.find(({ to }) => to.label === label)?.rpm ?? 0;
					const entry = { x: x((topSpeed * entryRPM) / maximumRPM), y: y(entryRPM) };

					return (
						<g key={label} style={{ stroke: gearColor(label) }} strokeLinecap='round'>
							<line
								x1={x(0)}
								y1={y(0)}
								x2={entry.x}
								y2={entry.y}
								strokeWidth={1.5}
								opacity={0.55}
							/>
							<line x1={entry.x} y1={entry.y} x2={x(topSpeed)} y2={y(maximumRPM)} strokeWidth={4} />
						</g>
					);
				})}

				{bySpeed.map(({ label, topSpeed }, index) => (
					<text
						key={label}
						x={x(topSpeed)}
						y={MARGIN.top - 11 - labelRows[index] * LABEL_HEIGHT}
						textAnchor='middle'
						className='figure-text'
						style={{ fill: gearColor(label) }}
					>
						{label}
					</text>
				))}
			</Figure>
		</div>
	);
}
