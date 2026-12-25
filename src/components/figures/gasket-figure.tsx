import { useId } from 'react';
import { DimensionLine, formatMm } from '@/components/figures/cylinder-figure';
import Figure from '@/components/figures/figure';

const PLATE = { x: 100, y: 110, half: 88, bore: 60, stud: 72 };
const LENS = { x: 298, y: 110, radius: 72 };
/** Where the gasket's bore edge sits inside the magnified section. */
const EDGE = LENS.x - 14;
const MAX_THICKNESS = 64;
const MIN_THICKNESS = 3;
const MAGNIFICATIONS = [200, 100, 50, 20, 10, 5, 2, 1];

const positive = (value: number | null) => (value && value > 0 ? value : null);

type Props = {
	bore: number | null;
	thickness: number | null;
};

/** Head gasket from above, with its bore edge magnified between the head and the cylinder. */
export default function GasketFigure(props: Props) {
	const clipId = useId();
	const bore = positive(props.bore);
	const thickness = positive(props.thickness);

	const thicknessInTopView = bore && thickness ? (thickness * 2 * PLATE.bore) / bore : null;
	const magnification = thicknessInTopView
		? (MAGNIFICATIONS.find((step) => thicknessInTopView * step <= MAX_THICKNESS) ?? null)
		: null;
	const exactHeight =
		thicknessInTopView && magnification ? thicknessInTopView * magnification : null;
	const height = exactHeight
		? Math.max(exactHeight, MIN_THICKNESS)
		: thicknessInTopView
			? MAX_THICKNESS
			: 48;
	const toScale = exactHeight !== null && exactHeight === height;

	const missing = [bore ? null : 'gasket bore', thickness ? null : 'crushed thickness'].filter(
		(name) => name !== null,
	);
	const caption =
		missing.length > 0
			? `Typical proportions fill in until you enter ${new Intl.ListFormat('en').format(missing)}.`
			: !toScale
				? 'The magnified edge is not to scale, because this thickness does not fit the drawing.'
				: magnification === 1
					? 'The edge section is drawn at the same scale as the top view.'
					: `The edge section is magnified ${magnification} times compared with the top view. Only the bore and thickness follow your measurements; the outer shape is an example.`;

	const title = [
		'Head gasket from above with a magnified section of its edge',
		bore ? `bore ${formatMm(bore)}` : null,
		thickness ? `thickness ${formatMm(thickness)}` : null,
	]
		.filter(Boolean)
		.join(', ');

	const top = LENS.y - height / 2;
	const bottom = LENS.y + height / 2;
	const plateEdge = PLATE.x + PLATE.bore;
	const { x, y, half, stud } = PLATE;

	return (
		<Figure
			title={title}
			viewBox='0 0 380 220'
			caption={caption}
			className='mx-auto w-full max-w-2xl lg:mx-0'
		>
			<rect
				x={x - half}
				y={y - half}
				width={half * 2}
				height={half * 2}
				rx={26}
				className='figure-outline fill-bronze/50'
			/>
			<circle cx={x} cy={y} r={PLATE.bore} className='figure-outline fill-background' />
			{[-1, 1].flatMap((column) =>
				[-1, 1].map((row) => (
					<circle
						key={`${column}${row}`}
						cx={x + column * (stud - 6)}
						cy={y + row * (stud - 6)}
						r={7}
						className='figure-outline fill-background'
					/>
				)),
			)}

			<clipPath id={clipId}>
				<circle cx={LENS.x} cy={LENS.y} r={LENS.radius} />
			</clipPath>
			<path
				className='figure-guide'
				d={`M${plateEdge} ${y - 9}L${LENS.x - 18} ${LENS.y - LENS.radius + 2}M${plateEdge} ${y + 9}L${LENS.x - 18} ${LENS.y + LENS.radius - 2}`}
			/>
			<circle cx={plateEdge} cy={y} r={9} className='figure-guide' />
			<circle cx={LENS.x} cy={LENS.y} r={LENS.radius} className='fill-field' />
			<g clipPath={`url(#${clipId})`}>
				<rect x={EDGE} y={0} width={120} height={top} className='figure-metal' />
				<rect x={EDGE} y={bottom} width={120} height={220 - bottom} className='figure-metal' />
				<rect x={EDGE} y={top} width={120} height={height} className='fill-bronze' />
				<path className='figure-outline' d={`M400 ${top}H${EDGE}V${bottom}H400M${EDGE} 0V220`} />
			</g>
			<circle cx={LENS.x} cy={LENS.y} r={LENS.radius} className='figure-outline' />
			<text x={LENS.x + 20} y={top - 9} textAnchor='middle' className='figure-text'>
				Head
			</text>
			<text x={LENS.x + 20} y={bottom + 18} textAnchor='middle' className='figure-text'>
				Cylinder
			</text>

			{bore ? (
				<>
					<DimensionLine x1={x - PLATE.bore} y1={y} x2={plateEdge} y2={y} />
					<text x={x} y={y - 8} textAnchor='middle' className='figure-text'>
						{formatMm(bore)}
					</text>
					<text x={x} y={y + 18} textAnchor='middle' className='figure-text-muted'>
						Bore
					</text>
				</>
			) : null}
			{thickness ? (
				<>
					<path
						className='figure-dimension'
						d={`M${EDGE - 3} ${top}H${EDGE - 25}M${EDGE - 3} ${bottom}H${EDGE - 25}`}
					/>
					<DimensionLine x1={EDGE - 20} y1={top} x2={EDGE - 20} y2={bottom} />
					<text x={LENS.x} y={LENS.y + LENS.radius + 22} textAnchor='middle'>
						<tspan className='figure-text-muted'>Thickness</tspan>
						<tspan dx={5} className='figure-text'>
							{formatMm(thickness)}
						</tspan>
					</text>
				</>
			) : null}
		</Figure>
	);
}
