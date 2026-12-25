import { camTimingFor } from '@/calculators/cam';
import Figure from '@/components/figures/figure';
import { cn } from '@/lib/utils';
import type { SpecValues } from '@/store/spec';

const CENTER_X = 190;
const CENTER_Y = 158;
const RIM = 104;
const FACE = 92;
const EXHAUST_RADIUS = 82;
const INTAKE_RADIUS = 68;
const LABEL_RADIUS = 118;
const LABEL_SPACING = 36;

const TICKS = Array.from({ length: 36 }, (_, index) => index * 10);

type Valve = 'intake' | 'exhaust';

const VALVES = {
	intake: { name: 'Intake', radius: INTAKE_RADIUS, stroke: 'stroke-blue', fill: 'fill-blue' },
	exhaust: {
		name: 'Exhaust',
		radius: EXHAUST_RADIUS,
		stroke: 'stroke-bronze',
		fill: 'fill-bronze',
	},
} as const;

type WheelEvent = {
	valve: Valve;
	action: 'Opens' | 'Closes';
	/** Position on the wheel, clockwise from top dead center. */
	angle: number;
	text: string;
};

/** Point at a crank angle measured clockwise from top dead center. */
function point(angle: number, radius: number) {
	const radians = (angle * Math.PI) / 180;

	return {
		x: CENTER_X + radius * Math.sin(radians),
		y: CENTER_Y - radius * Math.cos(radians),
	};
}

const coordinates = ({ x, y }: { x: number; y: number }) => `${x.toFixed(2)} ${y.toFixed(2)}`;

/** Clockwise arc. A lobe longer than a full turn is drawn as one turn. */
function arc(start: number, end: number, radius: number) {
	const sweep = Math.min(end - start, 359.9);

	return `M${coordinates(point(start, radius))}A${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 1 ${coordinates(point(start + sweep, radius))}`;
}

const wedge = (start: number, end: number, radius: number) =>
	`${arc(start, end, radius)}L${CENTER_X} ${CENTER_Y}Z`;

/** A negative event happens on the other side of its dead center, so it is named that way. */
const describe = (degrees: number, reference: string, opposite: string) =>
	`${Math.abs(degrees)}° ${degrees < 0 ? opposite : reference}`;

const withinRange = (degrees: number | null) =>
	degrees !== null && Math.abs(degrees) <= 180 ? degrees : null;

/** Places labels beside the rim and pushes them apart where they would overlap. */
function placeLabels(events: WheelEvent[]) {
	const place = (side: 1 | -1) => {
		const labels = events
			.map((event) => ({ event, side, anchor: point(event.angle, RIM + 6) }))
			.filter(({ anchor }) => (anchor.x >= CENTER_X ? 1 : -1) === side)
			.map((label) => ({ ...label, y: point(label.event.angle, LABEL_RADIUS).y }))
			.sort((a, b) => a.y - b.y);

		labels.forEach((label, index) => {
			if (index > 0) {
				label.y = Math.max(label.y, labels[index - 1].y + LABEL_SPACING);
			}
		});

		// Pushing down can run past the bottom of the wheel, so settle back up from there.
		let limit = CENTER_Y + LABEL_RADIUS;

		for (const label of [...labels].reverse()) {
			label.y = Math.min(label.y, limit);
			limit = label.y - LABEL_SPACING;
		}

		return labels.map((label) => ({
			...label,
			x:
				CENTER_X +
				side * Math.max(6, Math.sqrt(Math.max(0, LABEL_RADIUS ** 2 - (label.y - CENTER_Y) ** 2))),
		}));
	};

	return [...place(-1), ...place(1)];
}

export default function DegreeWheel({ values }: { values: SpecValues }) {
	const ivo = withinRange(values.ivo);
	const ivc = withinRange(values.ivc);
	const evo = withinRange(values.evo);
	const evc = withinRange(values.evc);
	const { intakeCenterline, exhaustCenterline, overlap } = camTimingFor({
		...values,
		ivo,
		ivc,
		evo,
		evc,
	});

	const events: WheelEvent[] = [];

	if (ivo !== null) {
		events.push({
			valve: 'intake',
			action: 'Opens',
			angle: -ivo,
			text: describe(ivo, 'BTDC', 'ATDC'),
		});
	}

	if (ivc !== null) {
		events.push({
			valve: 'intake',
			action: 'Closes',
			angle: 180 + ivc,
			text: describe(ivc, 'ABDC', 'BBDC'),
		});
	}

	if (evo !== null) {
		events.push({
			valve: 'exhaust',
			action: 'Opens',
			angle: 180 - evo,
			text: describe(evo, 'BBDC', 'ABDC'),
		});
	}

	if (evc !== null) {
		events.push({
			valve: 'exhaust',
			action: 'Closes',
			angle: evc,
			text: describe(evc, 'ATDC', 'BTDC'),
		});
	}

	const lobes = [
		ivo !== null && ivc !== null && ivo + 180 + ivc > 0
			? { valve: 'intake' as const, start: -ivo, end: 180 + ivc, centerline: intakeCenterline }
			: null,
		evo !== null && evc !== null && evo + 180 + evc > 0
			? {
					valve: 'exhaust' as const,
					start: 180 - evo,
					end: 360 + evc,
					centerline: exhaustCenterline === null ? null : -exhaustCenterline,
				}
			: null,
	].filter((lobe) => lobe !== null);

	const title = events.length
		? `Degree wheel. ${events
				.map(({ valve, action, text }) => `${VALVES[valve].name} ${action.toLowerCase()} ${text}`)
				.join(', ')}.`
		: 'Degree wheel with no valve events yet.';

	return (
		<Figure
			title={title}
			viewBox='0 0 380 316'
			className='max-w-xl'
			caption={
				events.length === 0
					? 'Enter the valve events from the cam card, or from your own degree wheel, to draw them here.'
					: `The crank turns clockwise. ${
							overlap === null
								? 'Enter all four events to see both lobes and the overlap.'
								: overlap > 0
									? 'The shaded wedge at TDC is the overlap, when both valves are open.'
									: 'There is no overlap, because the exhaust valve closes before the intake opens.'
						}`
			}
		>
			<circle cx={CENTER_X} cy={CENTER_Y} r={RIM} className='figure-metal' />
			<circle cx={CENTER_X} cy={CENTER_Y} r={FACE} className='fill-card' />
			<circle cx={CENTER_X} cy={CENTER_Y} r={RIM} className='figure-outline' />
			{TICKS.map((angle) => {
				const from = point(angle, RIM);
				const to = point(angle, angle % 90 === 0 ? FACE : angle % 30 === 0 ? RIM - 9 : RIM - 5);

				return (
					<line
						key={angle}
						x1={from.x.toFixed(2)}
						y1={from.y.toFixed(2)}
						x2={to.x.toFixed(2)}
						y2={to.y.toFixed(2)}
						className='stroke-foreground'
						strokeWidth={angle % 90 === 0 ? 2.5 : 1.25}
					/>
				);
			})}

			{overlap !== null && overlap > 0 && ivo !== null && evc !== null ? (
				<path d={wedge(-ivo, evc, FACE)} className='fill-violet/25' />
			) : null}

			{lobes.map(({ valve, start, end }) => (
				<path
					key={valve}
					d={arc(start, end, VALVES[valve].radius)}
					className={cn('fill-none', VALVES[valve].stroke)}
					strokeWidth={10}
				/>
			))}

			<g textAnchor='middle' className='figure-text sm:text-[11px]'>
				<text x={CENTER_X} y={CENTER_Y - 44}>
					TDC
				</text>
				<text x={CENTER_X} y={CENTER_Y + 54}>
					BDC
				</text>
			</g>

			{lobes.map(({ valve, centerline }) => {
				if (centerline === null) {
					return null;
				}

				const { name, radius, stroke, fill } = VALVES[valve];
				const hub = point(centerline, 8);
				const tip = point(centerline, radius + 5);
				const label = point(centerline, 36);

				return (
					<g key={valve}>
						<line
							x1={hub.x}
							y1={hub.y}
							x2={tip.x}
							y2={tip.y}
							className={stroke}
							strokeWidth={1.5}
							strokeDasharray='7 3 2 3'
						/>
						<g
							textAnchor='middle'
							className={cn('figure-text stroke-card sm:text-[11px]', fill)}
							strokeWidth={4}
							strokeLinejoin='round'
							style={{ paintOrder: 'stroke' }}
						>
							<text x={label.x} y={label.y - 6}>
								{name}
							</text>
							<text x={label.x} y={label.y + 16}>
								{Math.round(Math.abs(centerline) * 10) / 10}°
							</text>
						</g>
					</g>
				);
			})}
			<circle cx={CENTER_X} cy={CENTER_Y} r={5} className='fill-foreground' />

			{placeLabels(events).map(({ event, side, anchor, x, y }) => {
				const { radius, stroke, fill } = VALVES[event.valve];
				const inner = point(event.angle, radius - 6);

				return (
					<g key={`${event.valve}-${event.action}`}>
						<path
							d={`M${coordinates(inner)}L${coordinates(anchor)}L${(x - side * 2).toFixed(2)} ${y.toFixed(2)}`}
							className={cn('fill-none', stroke)}
							strokeWidth={2}
							strokeLinejoin='round'
						/>
						<g textAnchor={side === 1 ? 'start' : 'end'}>
							<text
								x={x + side * 3}
								y={y - 3}
								className={cn('figure-text-muted sm:text-[11px]', fill)}
							>
								{event.action}
							</text>
							<text x={x + side * 3} y={y + 12} className={cn('figure-text sm:text-[11px]', fill)}>
								{event.text}
							</text>
						</g>
					</g>
				);
			})}
		</Figure>
	);
}
