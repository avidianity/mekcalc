/** Round steps from zero up to `max`, aiming for `count` of them. */
export function axisTicks(max: number, count = 4) {
	const rough = max / count;
	const magnitude = 10 ** Math.floor(Math.log10(rough));
	const step = ([1, 2, 2.5, 5].find((size) => size * magnitude >= rough) ?? 10) * magnitude;

	return Array.from({ length: Math.floor(max / step) + 1 }, (_, index) => index * step);
}
