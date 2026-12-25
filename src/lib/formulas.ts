/**
 * Engine formulas. Lengths are in mm, volumes in cc and angles in crank degrees unless noted.
 * Results are never rounded here; rounding belongs to the display.
 */

const GRAVITY = 9.81;
const MM_PER_INCH = 25.4;

/** Converts lb/hr of petrol to cc/min. */
const CC_PER_MIN_PER_LB_PER_HOUR = 10.5;

/** Peak piston acceleration treated as the limit for a performance engine, in g. */
export const MAX_PISTON_ACCELERATION = 4500;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Runs `compute` only when every input is present and the result is finite,
 * so a half-filled form yields `null` instead of NaN or Infinity.
 */
export function derive<T extends readonly (number | null)[]>(
	inputs: readonly [...T],
	compute: (...values: { [K in keyof T]: number }) => number,
): number | null {
	if (inputs.some((value) => value === null)) {
		return null;
	}

	const result = compute(...(inputs as unknown as { [K in keyof T]: number }));

	return Number.isFinite(result) ? result : null;
}

/** Volume of a cylinder of the given bore and height. */
export function cylinderVolume(bore: number, height: number) {
	return ((Math.PI / 4) * bore ** 2 * height) / 1000;
}

export function displacement(bore: number, stroke: number, cylinders = 1) {
	return cylinderVolume(bore, stroke) * cylinders;
}

/**
 * Volume left above the piston at top dead centre, for one cylinder.
 * The deck volume is negative when the piston stands proud, and the dome is negative for a dish.
 */
export function unsweptVolumeFromParts(
	chamberVolume: number,
	gasketVolume: number,
	deckVolume: number,
	pistonDome: number,
) {
	return chamberVolume + gasketVolume + deckVolume - pistonDome;
}

/** Both volumes are per cylinder. */
export function compressionRatio(sweptVolume: number, unsweptVolume: number) {
	return (sweptVolume + unsweptVolume) / unsweptVolume;
}

/** Stroke left once the intake valve closes, `ivcAngle` degrees after bottom dead centre. */
export function effectiveStroke(stroke: number, ivcAngle: number) {
	return (stroke * (1 + Math.cos(toRadians(ivcAngle)))) / 2;
}

export function dynamicCompressionRatio(
	bore: number,
	stroke: number,
	unsweptVolume: number,
	ivcAngle: number,
) {
	return compressionRatio(cylinderVolume(bore, effectiveStroke(stroke, ivcAngle)), unsweptVolume);
}

/** Duration of a lobe that opens before one dead centre and closes after the other. */
export function camDuration(opens: number, closes: number) {
	return opens + 180 + closes;
}

/** Distance from top dead centre to the middle of a lobe. `tdcEvent` is IVO or EVC. */
export function camCenterline(duration: number, tdcEvent: number) {
	return duration / 2 - tdcEvent;
}

export function lobeSeparationAngle(intakeCenterline: number, exhaustCenterline: number) {
	return (intakeCenterline + exhaustCenterline) / 2;
}

/** Positive when the cam is advanced, negative when it is retarded. */
export function camAdvance(lsa: number, intakeCenterline: number) {
	return lsa - intakeCenterline;
}

export function valveOverlap(ivo: number, evc: number) {
	return ivo + evc;
}

/** Tyre width in mm, aspect ratio in percent and rim diameter in inches. */
export function tireCircumference(width: number, aspectRatio: number, rimDiameter: number) {
	return Math.PI * (rimDiameter * MM_PER_INCH + 2 * (aspectRatio / 100) * width);
}

/** Road speed in km/h. `totalRatio` is engine turns per wheel turn. */
export function roadSpeed(rpm: number, totalRatio: number, circumference: number) {
	return ((rpm / totalRatio) * circumference * 60) / 1_000_000;
}

/**
 * Required flow per injector in cc/min.
 * @param dutyCycle Highest duty cycle, as a fraction.
 * @param bsfc Brake specific fuel consumption in lb/hp/hr.
 */
export function injectorSize(hp: number, injectors: number, dutyCycle: number, bsfc: number) {
	return (hp * bsfc * CC_PER_MIN_PER_LB_PER_HOUR) / (injectors * dutyCycle);
}

/** Mean piston speed in m/s. */
export function meanPistonSpeed(stroke: number, rpm: number) {
	return (2 * (stroke / 1000) * rpm) / 60;
}

/** Piston speed in m/s at a crank angle measured from top dead centre. */
export function pistonSpeedAt(angle: number, stroke: number, rodLength: number, rpm: number) {
	const crankRadius = stroke / 2;
	const theta = toRadians(angle);
	const angularSpeed = (2 * Math.PI * rpm) / 60;
	const rodTerm =
		(crankRadius * Math.cos(theta)) /
		Math.sqrt(rodLength ** 2 - (crankRadius * Math.sin(theta)) ** 2);

	return ((crankRadius * angularSpeed) / 1000) * Math.sin(theta) * (1 + rodTerm);
}

/** Peak piston speed in m/s, including the effect of rod angle. */
export function peakPistonSpeed(stroke: number, rodLength: number, rpm: number) {
	const rodRatio = stroke / 2 / rodLength;

	return ((Math.PI * (stroke / 1000) * rpm) / 60) * Math.sqrt(1 + rodRatio ** 2);
}

/**
 * RPM at which the piston reaches `maxAcceleration` g at top dead centre.
 * Solves a = r * w^2 * (1 + r / L) for engine speed, where r is half the stroke.
 */
export function rpmAtPistonAcceleration(
	stroke: number,
	rodLength: number,
	maxAcceleration = MAX_PISTON_ACCELERATION,
) {
	const crankRadius = stroke / 2;
	const angularSpeed = Math.sqrt(
		(maxAcceleration * GRAVITY) / ((crankRadius / 1000) * (1 + crankRadius / rodLength)),
	);

	return (angularSpeed * 60) / (2 * Math.PI);
}
