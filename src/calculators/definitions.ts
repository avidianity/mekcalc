import { camTimingFor } from '@/calculators/cam';
import { GEARS, gearingFor } from '@/calculators/gears';
import type { CalculatorDefinition, FieldDefinition } from '@/calculators/types';
import {
	compressionRatio,
	cylinderVolume,
	derive,
	displacement,
	dynamicCompressionRatio,
	effectiveStroke,
	injectorSize,
	meanPistonSpeed,
	peakPistonSpeed,
	rpmAtPistonAcceleration,
} from '@/lib/formulas';
import { formatNumber } from '@/lib/format';

const cylinders: FieldDefinition = {
	key: 'cylinders',
	spec: 'cylinders',
	label: 'Cylinders',
	min: 1,
};
const bore: FieldDefinition = { key: 'bore', spec: 'bore', label: 'Bore', unit: 'mm', min: 1 };
const stroke: FieldDefinition = {
	key: 'stroke',
	spec: 'stroke',
	label: 'Stroke',
	unit: 'mm',
	min: 1,
};
const unsweptVolume: FieldDefinition = {
	key: 'unsweptVolume',
	spec: 'unsweptVolume',
	label: 'Unswept volume',
	unit: 'cc',
	hint: 'Per cylinder: chamber, gasket and deck, less any piston dome.',
	min: 0.1,
};

/** What the unswept volume is made of, besides the gasket. */
const unsweptParts: readonly FieldDefinition[] = [
	{
		key: 'chamberVolume',
		spec: 'chamberVolume',
		label: 'Chamber volume',
		unit: 'cc',
		hint: 'Measured in the head with the valves and plug fitted.',
		min: 0.1,
	},
	{
		key: 'deckClearance',
		spec: 'deckClearance',
		label: 'Deck clearance',
		unit: 'mm',
		hint: 'Piston below the deck at top dead center. Negative if it stands proud.',
		min: -20,
		max: 20,
	},
	{
		key: 'pistonDome',
		spec: 'pistonDome',
		label: 'Piston dome',
		unit: 'cc',
		hint: 'Negative for a dish or valve pockets.',
		min: -200,
		max: 200,
	},
];

export const displacementCalculator: CalculatorDefinition = {
	id: 'displacement',
	title: 'Engine displacement',
	href: '/engine-displacement',
	collection: 'engine-displacement',
	fields: [bore, stroke, cylinders],
	summarize: (values) => [
		{
			label: 'Displacement',
			value: formatNumber(derive([values.bore, values.stroke, values.cylinders], displacement), 1),
			unit: 'cc',
		},
		{
			label: 'Bore to stroke',
			value: formatNumber(
				derive([values.bore, values.stroke], (b, s) => b / s),
				2,
			),
		},
	],
};

export const staticCompressionCalculator: CalculatorDefinition = {
	id: 'static-compression',
	title: 'Static compression ratio',
	href: '/compression-ratio/static',
	collection: 'static-compression-ratio',
	fields: [bore, stroke, cylinders, unsweptVolume],
	parts: unsweptParts,
	summarize: (values) => [
		{
			label: 'Static compression',
			value: formatNumber(
				derive([values.bore, values.stroke, values.unsweptVolume], (b, s, unswept) =>
					compressionRatio(cylinderVolume(b, s), unswept),
				),
				2,
			),
			unit: ':1',
		},
		{
			label: 'Displacement',
			value: formatNumber(derive([values.bore, values.stroke, values.cylinders], displacement), 1),
			unit: 'cc',
		},
	],
};

export const dynamicCompressionCalculator: CalculatorDefinition = {
	id: 'dynamic-compression',
	title: 'Dynamic compression ratio',
	href: '/compression-ratio/dynamic',
	collection: 'dynamic-compression-ratio',
	fields: [
		bore,
		stroke,
		cylinders,
		unsweptVolume,
		{
			key: 'ivcAngle',
			spec: 'ivcAngle',
			label: 'Intake valve closes',
			unit: '° ABDC',
			min: 0,
			max: 179,
			suggestion: { from: 'ivc', label: 'from cam timing' },
		},
	],
	parts: unsweptParts,
	summarize: (values) => [
		{
			label: 'Dynamic compression',
			value: formatNumber(
				derive(
					[values.bore, values.stroke, values.unsweptVolume, values.ivcAngle],
					dynamicCompressionRatio,
				),
				2,
			),
			unit: ':1',
		},
		{
			label: 'Static compression',
			value: formatNumber(
				derive([values.bore, values.stroke, values.unsweptVolume], (b, s, unswept) =>
					compressionRatio(cylinderVolume(b, s), unswept),
				),
				2,
			),
			unit: ':1',
		},
		{
			label: 'Effective stroke',
			value: formatNumber(derive([values.stroke, values.ivcAngle], effectiveStroke), 2),
			unit: 'mm',
		},
		{
			label: 'Displacement',
			value: formatNumber(derive([values.bore, values.stroke, values.cylinders], displacement), 1),
			unit: 'cc',
		},
	],
};

export const gasketCalculator: CalculatorDefinition = {
	id: 'gasket',
	title: 'Gasket volume',
	href: '/gasket-volume',
	collection: 'gasket-volume',
	fields: [
		{
			key: 'bore',
			spec: 'gasketBore',
			label: 'Gasket bore',
			unit: 'mm',
			min: 1,
			suggestion: { from: 'bore', label: 'from cylinder bore' },
		},
		{
			key: 'thickness',
			spec: 'gasketThickness',
			label: 'Crushed thickness',
			unit: 'mm',
			min: 0.01,
		},
	],
	summarize: (values) => [
		{
			label: 'Gasket volume',
			value: formatNumber(derive([values.gasketBore, values.gasketThickness], cylinderVolume), 2),
			unit: 'cc',
		},
	],
};

const camEvent = (key: 'ivo' | 'ivc' | 'evo' | 'evc', label: string, unit: string) =>
	({ key, spec: key, label, unit, min: -180, max: 180 }) satisfies FieldDefinition;

export const camTimingCalculator: CalculatorDefinition = {
	id: 'cam-timing',
	title: 'Camshaft timing',
	href: '/camshaft-timing',
	collection: 'camshaft-timing',
	fields: [
		camEvent('ivo', 'Intake opens', '° BTDC'),
		camEvent('ivc', 'Intake closes', '° ABDC'),
		camEvent('evo', 'Exhaust opens', '° BBDC'),
		camEvent('evc', 'Exhaust closes', '° ATDC'),
	],
	summarize: (values) => {
		const cam = camTimingFor(values);

		return [
			{ label: 'Lobe separation', value: formatNumber(cam.lsa, 1), unit: '°' },
			{ label: 'Overlap', value: formatNumber(cam.overlap, 1), unit: '°' },
			{ label: 'Advance', value: formatNumber(cam.advance, 1), unit: '°' },
			{ label: 'Intake duration', value: formatNumber(cam.intakeDuration, 1), unit: '°' },
			{ label: 'Exhaust duration', value: formatNumber(cam.exhaustDuration, 1), unit: '°' },
			{
				label: 'Intake centerline',
				value: formatNumber(cam.intakeCenterline, 1),
				unit: '° ATDC',
			},
			{
				label: 'Exhaust centerline',
				value: formatNumber(cam.exhaustCenterline, 1),
				unit: '° BTDC',
			},
		];
	},
};

export const topSpeedCalculator: CalculatorDefinition = {
	id: 'top-speed',
	title: 'Top speed',
	href: '/top-speed',
	collection: 'top-speed',
	fields: [
		{
			key: 'maximumRPM',
			spec: 'maximumRPM',
			label: 'Maximum RPM',
			unit: 'rpm',
			min: 1,
			suggestion: { from: 'pistonRpm', label: 'from piston speed' },
		},
		{
			key: 'primaryDriveRatio',
			spec: 'primaryDriveRatio',
			label: 'Primary drive ratio',
			min: 0.1,
		},
		{
			key: 'frontSprocket',
			spec: 'frontSprocket',
			label: 'Front sprocket',
			unit: 'teeth',
			min: 1,
		},
		{ key: 'rearSprocket', spec: 'rearSprocket', label: 'Rear sprocket', unit: 'teeth', min: 1 },
		{ key: 'tireWidth', spec: 'tireWidth', label: 'Tire width', unit: 'mm', min: 1 },
		{
			key: 'tireAspectRatio',
			spec: 'tireAspectRatio',
			label: 'Aspect ratio',
			unit: '%',
			min: 1,
		},
		{ key: 'rimSize', spec: 'rimSize', label: 'Rim size', unit: 'in', min: 1 },
		...GEARS.flatMap(({ label, driven, drive }, index): FieldDefinition[] => [
			{
				key: driven,
				spec: driven,
				label: `${label} gear driven teeth`,
				min: 1,
				optional: index > 0,
			},
			{
				key: drive,
				spec: drive,
				label: `${label} gear drive teeth`,
				min: 1,
				optional: index > 0,
			},
		]),
	],
	summarize: (values) => {
		const { circumference, finalDrive, fastest } = gearingFor(values);

		return [
			{
				label: fastest ? `Top speed in ${fastest.label}` : 'Top speed',
				value: formatNumber(fastest?.topSpeed ?? null),
				unit: 'km/h',
			},
			{ label: 'Tire circumference', value: formatNumber(circumference), unit: 'mm' },
			{ label: 'Final drive', value: formatNumber(finalDrive, 2), unit: ':1' },
		];
	},
};

export const pistonSpeedCalculator: CalculatorDefinition = {
	id: 'piston-speed',
	title: 'Piston speed',
	href: '/piston-speed',
	collection: 'piston-speed',
	fields: [
		stroke,
		{
			key: 'rodLength',
			spec: 'rodLength',
			label: 'Connecting rod length',
			unit: 'mm',
			hint: 'Center to center.',
			min: 1,
		},
		{
			key: 'rpm',
			spec: 'pistonRpm',
			label: 'Engine speed',
			unit: 'rpm',
			min: 1,
			suggestion: { from: 'maximumRPM', label: 'from top speed' },
		},
	],
	summarize: (values) => {
		// The crank cannot turn unless the rod is longer than half the stroke.
		const rodLength = derive([values.rodLength, values.stroke], (rod, s) =>
			rod > s / 2 ? rod : NaN,
		);

		return [
			{
				label: 'Mean piston speed',
				value: formatNumber(derive([values.stroke, values.pistonRpm], meanPistonSpeed), 2),
				unit: 'm/s',
			},
			{
				label: 'Peak piston speed',
				value: formatNumber(
					derive([values.stroke, rodLength, values.pistonRpm], peakPistonSpeed),
					2,
				),
				unit: 'm/s',
			},
			{
				label: 'Safe RPM',
				value: formatNumber(
					derive([values.stroke, rodLength], (s, rod) => rpmAtPistonAcceleration(s, rod)),
				),
				unit: 'rpm',
			},
			{
				label: 'Rod ratio',
				value: formatNumber(
					derive([rodLength, values.stroke], (rod, s) => rod / s),
					2,
				),
			},
		];
	},
};

export const injectorCalculator: CalculatorDefinition = {
	id: 'injector',
	title: 'Injector size',
	href: '/injector/calculator',
	collection: 'injector-calculator',
	fields: [
		{ key: 'hp', spec: 'hp', label: 'Target power', unit: 'hp', min: 0.1 },
		{ key: 'injectors', spec: 'injectors', label: 'Injectors', min: 1 },
		{
			key: 'maxIDC',
			spec: 'maxIDC',
			label: 'Maximum duty cycle',
			unit: '%',
			hint: '80% leaves headroom at full throttle.',
			min: 1,
			max: 100,
		},
		{
			key: 'bsfc',
			spec: 'bsfc',
			label: 'Fuel consumption (BSFC)',
			unit: 'lb/hp/hr',
			hint: '0.5 suits naturally aspirated engines.',
			min: 0.1,
			max: 2,
		},
	],
	summarize: (values) => [
		{
			label: 'Size per injector',
			value: formatNumber(
				derive(
					[values.hp, values.injectors, values.maxIDC, values.bsfc],
					(hp, injectors, duty, bsfc) => injectorSize(hp, injectors, duty / 100, bsfc),
				),
			),
			unit: 'cc/min',
		},
	],
};

/** In the order an engine gets measured and built. */
export const calculators = [
	displacementCalculator,
	gasketCalculator,
	staticCompressionCalculator,
	dynamicCompressionCalculator,
	camTimingCalculator,
	pistonSpeedCalculator,
	injectorCalculator,
	topSpeedCalculator,
] as const;
