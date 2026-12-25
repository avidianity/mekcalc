const formatters = new Map<number, Intl.NumberFormat>();

/** Formats a result with a fixed number of decimals. Missing results stay `null`. */
export function formatNumber(value: number | null, decimals = 0): string | null {
	if (value === null) {
		return null;
	}

	let formatter = formatters.get(decimals);

	if (!formatter) {
		formatter = new Intl.NumberFormat('en-US', {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals,
		});
		formatters.set(decimals, formatter);
	}

	return formatter.format(value);
}
