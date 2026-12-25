import Figure from '@/components/figures/figure';
import { effectiveStroke } from '@/lib/formulas';

const WIDTH = 380;
const HEIGHT = 400;
const CENTER = WIDTH / 2;
const HEAD = 34;
const WALL = 10;
const FIN = 14;
const FIN_PITCH = 14;
const ROD_STUB = 14;
const BORE_DIMENSION = 40;
const MAX_BORE = 150;
const MAX_CONTENT = HEIGHT - 16 - HEAD - BORE_DIMENSION;

/** Proportions used until the real measurements are known, relative to the bore. */
const TYPICAL_STROKE = 0.92;
const TYPICAL_CHAMBER = 0.09;
const PISTON_HEIGHT = 0.6;

const positive = (value: number | null | undefined) => (value && value > 0 ? value : null);
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Formats a drawn measurement with at most two decimals. */
export const formatMm = (value: number) => `${Number(value.toFixed(2))} mm`;

export function DimensionLine({
	x1,
	y1,
	x2,
	y2,
}: {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}) {
	const length = Math.hypot(x2 - x1, y2 - y1);
	const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
	const head = Math.min(7, length / 3);

	return (
		<path
			className='figure-dimension'
			transform={`translate(${x1} ${y1}) rotate(${angle})`}
			d={`M0 0H${length}M${head} ${-head / 2}L0 0L${head} ${head / 2}M${length - head} ${-head / 2}L${length} 0L${length - head} ${head / 2}`}
		/>
	);
}

function DimensionLabel({
	x,
	y,
	anchor,
	name,
	value,
}: {
	x: number;
	y: number;
	anchor: 'start' | 'end';
	name: string;
	value: string;
}) {
	return (
		<text textAnchor={anchor}>
			<tspan x={x} y={y - 4} className='figure-text-muted'>
				{name}
			</tspan>
			<tspan x={x} y={y + 12} className='figure-text'>
				{value}
			</tspan>
		</text>
	);
}

type Props = {
	bore: number | null;
	stroke: number | null;
	cylinders: number | null;
	/** Leave out when the calculator does not use it. `null` means it still has to be entered. */
	unsweptVolume?: number | null;
	/** Leave out when the calculator does not use it. `null` means it still has to be entered. */
	ivcAngle?: number | null;
};

/** Cross-section of one cylinder with the piston at bottom dead centre. */
export default function CylinderFigure({ cylinders, unsweptVolume, ivcAngle, ...props }: Props) {
	const bore = positive(props.bore);
	const stroke = positive(props.stroke);
	const unswept = positive(unsweptVolume);
	const closing = typeof ivcAngle === 'number' && ivcAngle >= 0 && ivcAngle < 180 ? ivcAngle : null;
	const chamber = bore && unswept ? (unswept * 1000) / ((Math.PI / 4) * bore ** 2) : null;
	const effective = stroke && closing !== null ? effectiveStroke(stroke, closing) : null;

	const boreSize = bore ?? (stroke ? stroke / TYPICAL_STROKE : 1);
	const strokeSize = stroke ?? boreSize * TYPICAL_STROKE;
	const chamberSize = chamber ?? boreSize * TYPICAL_CHAMBER;
	const drawnStroke = clamp(strokeSize, boreSize * 0.4, boreSize * 3);
	const drawnChamber = clamp(chamberSize, boreSize * 0.015, drawnStroke);
	const toScale = drawnStroke === strokeSize && drawnChamber === chamberSize;

	const scale = Math.min(
		MAX_BORE / boreSize,
		MAX_CONTENT / (drawnChamber + drawnStroke + boreSize * PISTON_HEIGHT),
	);
	const boreWidth = boreSize * scale;
	const pistonHeight = boreWidth * PISTON_HEIGHT;
	const strokeHeight = drawnStroke * scale;
	const chamberHeight = drawnChamber * scale;

	const contentHeight = HEAD + chamberHeight + strokeHeight + pistonHeight + BORE_DIMENSION;
	const top = (HEIGHT - contentHeight) / 2;
	const roof = top + HEAD;
	const deck = roof + chamberHeight;
	const crown = deck + strokeHeight;
	const pistonBottom = crown + pistonHeight;
	const wallBottom = crown + pistonHeight * 0.55;
	const left = CENTER - boreWidth / 2;
	const right = CENTER + boreWidth / 2;
	const outerLeft = left - WALL;
	const outerRight = right + WALL;
	const dimensionRight = outerRight + FIN + 14;
	const dimensionLeft = outerLeft - FIN - 14;
	const boreDimensionY = pistonBottom + 20;
	const rodWidth = boreWidth * 0.17;
	const closingY = effective && stroke ? deck + (effective / stroke) * strokeHeight : null;
	const finCount = Math.floor((wallBottom - deck - 6) / FIN_PITCH);

	const missing = [
		bore ? null : 'bore',
		stroke ? null : 'stroke',
		unsweptVolume === undefined || unswept ? null : 'unswept volume',
		ivcAngle === undefined || closing !== null ? null : 'the intake closing angle',
	].filter((name) => name !== null);

	const caption = [
		missing.length > 0
			? `Typical proportions fill in until you enter ${new Intl.ListFormat('en').format(missing)}.`
			: toScale
				? 'Drawn to scale from your measurements.'
				: 'These proportions are too extreme to fit, so the drawing is not to scale.',
		chamber
			? 'The chamber is shown as a flat space as wide as the bore, holding the same unswept volume.'
			: null,
		closingY !== null
			? 'Compression starts at the dashed line, where the intake valve closes.'
			: null,
		cylinders && cylinders > 1 ? `The drawing shows one of ${cylinders} cylinders.` : null,
	]
		.filter(Boolean)
		.join(' ');

	const title = [
		'Cross-section of a cylinder with the piston at the bottom of its stroke',
		bore ? `bore ${formatMm(bore)}` : null,
		stroke ? `stroke ${formatMm(stroke)}` : null,
		chamber ? `chamber height ${formatMm(chamber)}` : null,
		effective ? `effective stroke ${formatMm(effective)}` : null,
	]
		.filter(Boolean)
		.join(', ');

	return (
		<Figure
			title={title}
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			caption={caption}
			className='mx-auto w-full max-w-lg lg:mx-0'
		>
			<g className='figure-metal'>
				<rect
					x={outerLeft - 6}
					y={top + 10}
					width={boreWidth + 2 * WALL + 12}
					height={deck - top - 10}
					rx={3}
				/>
				{[0, 1, 2, 3, 4].map((index) => (
					<rect
						key={index}
						x={outerLeft + 4 + (index * (boreWidth + 2 * WALL - 14)) / 4}
						y={top}
						width={6}
						height={14}
						rx={2}
					/>
				))}
				<rect x={outerLeft} y={deck} width={WALL} height={wallBottom - deck} />
				<rect x={right} y={deck} width={WALL} height={wallBottom - deck} />
				{Array.from({ length: finCount }, (_, index) => {
					const y = deck + 6 + index * FIN_PITCH;

					return (
						<g key={index}>
							<rect x={outerLeft - FIN} y={y} width={FIN + 1} height={6} rx={2} />
							<rect x={outerRight - 1} y={y} width={FIN + 1} height={6} rx={2} />
						</g>
					);
				})}
			</g>

			<rect x={left} y={roof} width={boreWidth} height={crown - roof} className='fill-field' />
			{closingY !== null ? (
				<rect
					x={left}
					y={deck}
					width={boreWidth}
					height={closingY - deck}
					className='fill-blue/25'
				/>
			) : null}
			{chamber ? (
				<rect
					x={left}
					y={roof}
					width={boreWidth}
					height={chamberHeight}
					className='fill-bronze/50'
				/>
			) : null}

			<path
				className='figure-guide'
				strokeDasharray='5 4'
				d={`M${left} ${deck + Math.min(18, strokeHeight / 3)}V${deck}H${right}v${Math.min(18, strokeHeight / 3)}`}
			/>

			<path
				className='figure-outline fill-metal'
				d={`M${CENTER - rodWidth / 2} ${crown + pistonHeight * 0.55}V${pistonBottom + ROD_STUB - 6}l${rodWidth / 3} 5l${rodWidth / 3} -8l${rodWidth / 3} 5V${crown + pistonHeight * 0.55}`}
			/>
			<path
				className='figure-outline fill-card'
				d={`M${left + 1} ${crown}H${right - 1}V${pistonBottom}H${right - boreWidth * 0.2}L${right - boreWidth * 0.27} ${crown + pistonHeight * 0.8}H${left + boreWidth * 0.27}L${left + boreWidth * 0.2} ${pistonBottom}H${left + 1}Z`}
			/>
			{[0.12, 0.22, 0.32].map((position) => (
				<path
					key={position}
					className='figure-outline'
					d={`M${left + 1} ${crown + pistonHeight * position}H${right - 1}`}
				/>
			))}
			<circle
				className='figure-outline fill-metal'
				cx={CENTER}
				cy={crown + pistonHeight * 0.56}
				r={boreWidth * 0.08}
			/>
			<path
				className='figure-outline'
				d={`M${left} ${wallBottom}V${roof}H${right}V${wallBottom}`}
			/>

			{closingY !== null && closing !== null ? (
				<>
					<path
						className='fill-none stroke-blue'
						strokeWidth={2}
						strokeDasharray='7 4'
						d={`M${left} ${closingY}H${right}`}
					/>
					{boreWidth >= 100 && strokeHeight >= 60 ? (
						<text
							x={CENTER}
							y={closingY - deck >= 40 ? closingY - 7 : closingY + 17}
							textAnchor='middle'
							className='figure-text'
						>
							Closes {Number(closing.toFixed(1))}°
						</text>
					) : null}
				</>
			) : null}

			{bore ? (
				<>
					<path
						className='figure-dimension'
						strokeWidth={1}
						d={`M${left} ${pistonBottom + 5}V${boreDimensionY + 5}M${right} ${pistonBottom + 5}V${boreDimensionY + 5}`}
					/>
					<DimensionLine x1={left} y1={boreDimensionY} x2={right} y2={boreDimensionY} />
					<text x={CENTER} y={boreDimensionY + 18} textAnchor='middle'>
						<tspan className='figure-text-muted'>Bore</tspan>
						<tspan dx={5} className='figure-text'>
							{formatMm(bore)}
						</tspan>
					</text>
				</>
			) : null}

			{stroke ? (
				<>
					<path
						className='figure-dimension'
						d={`M${outerRight + FIN + 3} ${deck}H${dimensionRight + 5}M${outerRight + FIN + 3} ${crown}H${dimensionRight + 5}`}
					/>
					<DimensionLine x1={dimensionRight} y1={deck} x2={dimensionRight} y2={crown} />
					<DimensionLabel
						x={dimensionRight + 8}
						y={(deck + crown) / 2}
						anchor='start'
						name='Stroke'
						value={formatMm(stroke)}
					/>
				</>
			) : null}

			{chamber ? (
				<>
					<path
						className='figure-dimension'
						d={`M${outerRight + FIN + 3} ${roof}H${dimensionRight + 5}M${outerRight + FIN + 3} ${deck}H${dimensionRight + 5}`}
					/>
					<DimensionLine x1={dimensionRight} y1={roof} x2={dimensionRight} y2={deck} />
					<DimensionLabel
						x={dimensionRight + 8}
						y={(roof + deck) / 2 - 10}
						anchor='start'
						name='Chamber'
						value={formatMm(chamber)}
					/>
				</>
			) : null}

			{closingY !== null && effective ? (
				<>
					<path
						className='figure-dimension'
						d={`M${outerLeft - FIN - 3} ${deck}H${dimensionLeft - 5}M${outerLeft - FIN - 3} ${closingY}H${dimensionLeft - 5}`}
					/>
					<DimensionLine x1={dimensionLeft} y1={deck} x2={dimensionLeft} y2={closingY} />
					<DimensionLabel
						x={dimensionLeft - 8}
						y={(deck + closingY) / 2}
						anchor='end'
						name='Effective'
						value={formatMm(effective)}
					/>
				</>
			) : null}
		</Figure>
	);
}
