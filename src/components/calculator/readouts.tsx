import type { Readout } from '@/calculators/types';
import { cn } from '@/lib/utils';

type ReadoutValueProps = Omit<Readout, 'label'> & { className?: string };

/** Degree signs and ":1" belong to the number, so they sit against it. */
export function ReadoutValue({ value, unit, className }: ReadoutValueProps) {
	if (value === null) {
		return <span className={cn('type-cast text-muted-foreground', className)}>--</span>;
	}

	const degrees = unit?.startsWith('°') ?? false;
	const suffix = degrees ? unit?.slice(1).trim() : unit;

	return (
		<span className={cn('type-cast whitespace-nowrap', className)}>
			{value}
			{degrees ? '°' : null}
			{suffix ? (
				<span
					className={cn(
						'text-[max(0.45em,0.75rem)] leading-none tracking-normal',
						!suffix.startsWith(':') && 'ml-[0.3em]',
					)}
				>
					{suffix}
				</span>
			) : null}
		</span>
	);
}

/**
 * The headline result with supporting results below it.
 * On a phone the supporting results stay on one scrolling row, which leaves room for the keyboard.
 */
export default function Readouts({ readouts }: { readouts: readonly [Readout, ...Readout[]] }) {
	const [headline, ...rest] = readouts;

	return (
		<div className='grid gap-2 lg:gap-5'>
			<dl aria-live='polite'>
				<dt className='text-sm font-semibold lg:text-base'>{headline.label}</dt>
				<dd className='leading-none'>
					<ReadoutValue
						value={headline.value}
						unit={headline.unit}
						className='text-[2.75rem] leading-none sm:text-6xl sm:leading-none lg:text-8xl lg:leading-none'
					/>
				</dd>
			</dl>
			{rest.length > 0 ? (
				<dl className='-mx-4 flex gap-x-7 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:gap-y-3 sm:px-0 lg:gap-x-8 lg:gap-y-5 [&::-webkit-scrollbar]:hidden'>
					{rest.map(({ label, value, unit }) => (
						<div key={label} className='shrink-0'>
							<dt className='text-[0.8125rem] text-muted-foreground lg:text-sm'>{label}</dt>
							<dd>
								<ReadoutValue value={value} unit={unit} className='text-lg lg:text-2xl' />
							</dd>
						</div>
					))}
				</dl>
			) : null}
		</div>
	);
}
