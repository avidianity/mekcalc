import { derive, roadSpeed, tireCircumference } from '@/lib/formulas';
import type { SpecKey, SpecValues } from '@/store/spec';

/** `driven` and `drive` are tooth counts, as printed in a service manual: 34/12. */
export const GEARS = [
	{ label: '1st', driven: 'firstGearFront', drive: 'firstGearRear' },
	{ label: '2nd', driven: 'secondGearFront', drive: 'secondGearRear' },
	{ label: '3rd', driven: 'thirdGearFront', drive: 'thirdGearRear' },
	{ label: '4th', driven: 'fourthGearFront', drive: 'fourthGearRear' },
	{ label: '5th', driven: 'fifthGearFront', drive: 'fifthGearRear' },
	{ label: '6th', driven: 'sixthGearFront', drive: 'sixthGearRear' },
] as const satisfies readonly { label: string; driven: SpecKey; drive: SpecKey }[];

export type GearResult = {
	label: string;
	/** Internal ratio of the gear pair. */
	ratio: number;
	/** Engine turns per wheel turn. */
	totalRatio: number;
	/** Speed in km/h at the maximum RPM. */
	topSpeed: number;
};

export function gearingFor(values: SpecValues) {
	const circumference = derive(
		[values.tireWidth, values.tireAspectRatio, values.rimSize],
		tireCircumference,
	);
	const finalDrive = derive(
		[values.rearSprocket, values.frontSprocket],
		(rear, front) => rear / front,
	);

	const gears = GEARS.flatMap(({ label, driven, drive }): GearResult[] => {
		const ratio = derive([values[driven], values[drive]], (a, b) => a / b);
		const totalRatio = derive(
			[ratio, finalDrive, values.primaryDriveRatio],
			(gear, final, primary) => gear * final * primary,
		);
		const topSpeed = derive([values.maximumRPM, totalRatio, circumference], roadSpeed);

		return ratio === null || totalRatio === null || topSpeed === null
			? []
			: [{ label, ratio, totalRatio, topSpeed }];
	});

	const fastest = gears.reduce<GearResult | null>(
		(best, gear) => (best && best.topSpeed >= gear.topSpeed ? best : gear),
		null,
	);

	return { circumference, finalDrive, gears, fastest };
}
