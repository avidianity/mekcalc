import {
	camAdvance,
	camCenterline,
	camDuration,
	derive,
	lobeSeparationAngle,
	valveOverlap,
} from '@/lib/formulas';
import type { SpecValues } from '@/store/spec';

export function camTimingFor({ ivo, ivc, evo, evc }: SpecValues) {
	const intakeDuration = derive([ivo, ivc], camDuration);
	const exhaustDuration = derive([evo, evc], camDuration);
	const intakeCenterline = derive([intakeDuration, ivo], camCenterline);
	const exhaustCenterline = derive([exhaustDuration, evc], camCenterline);
	const lsa = derive([intakeCenterline, exhaustCenterline], lobeSeparationAngle);

	return {
		intakeDuration,
		exhaustDuration,
		intakeCenterline,
		exhaustCenterline,
		lsa,
		advance: derive([lsa, intakeCenterline], camAdvance),
		overlap: derive([ivo, evc], valveOverlap),
	};
}
