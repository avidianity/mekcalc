'use client';

import { type ReactNode, useId, useState } from 'react';
import { cn } from '@/lib/utils';

const NUMERIC = /^-?\d*[.,]?\d*$/;

function parse(text: string): number | null {
	const value = Number.parseFloat(text.replace(',', '.'));

	return Number.isFinite(value) ? value : null;
}

/** Lets the keyboard's enter key walk through the measurements. */
function focusNext(current: HTMLInputElement) {
	const inputs = [
		...document.querySelectorAll<HTMLInputElement>('main input[inputmode="decimal"]'),
	].filter((input) => input.offsetParent !== null);
	const next = inputs[inputs.indexOf(current) + 1];

	if (next) {
		next.focus();
	} else {
		current.blur();
	}
}

type Props = {
	label: string;
	value: number | null;
	onChange: (value: number | null) => void;
	unit?: string;
	hint?: ReactNode;
	/** Shown while the field is empty, for a value that follows from other measurements. */
	placeholder?: string;
	error?: string | null;
	/** Adds a sign button, because phone number pads have no minus key. */
	signed?: boolean;
	/** Keeps the label for screen readers only, for example inside a table. */
	hideLabel?: boolean;
	className?: string;
};

/**
 * Decimal input that keeps what the user typed until they leave the field,
 * so partial values such as "0." survive while the parsed number updates live.
 */
export default function NumberField({
	label,
	value,
	onChange,
	unit,
	hint,
	placeholder,
	error,
	signed = false,
	hideLabel = false,
	className,
}: Props) {
	const id = useId();
	const [draft, setDraft] = useState<string | null>(null);
	const messageId = `${id}-message`;
	const message = error ?? hint;

	return (
		<div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
			<label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-sm font-semibold'}>
				{label}
			</label>
			<div
				className={cn(
					'flex h-12 items-center rounded-md border border-input bg-field focus-within:border-ring focus-within:ring-2 focus-within:ring-ring',
					error && 'border-destructive',
				)}
			>
				{signed ? (
					<button
						type='button'
						aria-label={`Change sign of ${label.toLowerCase()}`}
						disabled={!value}
						onClick={() => {
							setDraft(null);
							onChange(value === null ? null : -value);
						}}
						className='h-full w-11 shrink-0 rounded-l-md border-r text-lg text-muted-foreground hover:bg-accent disabled:opacity-40'
					>
						±
					</button>
				) : null}
				<input
					id={id}
					type='text'
					inputMode='decimal'
					enterKeyHint='next'
					autoComplete='off'
					placeholder={placeholder}
					value={draft ?? value?.toString() ?? ''}
					aria-invalid={error ? true : undefined}
					aria-describedby={message ? messageId : undefined}
					onFocus={(event) => event.target.select()}
					onBlur={() => setDraft(null)}
					onKeyDown={(event) => {
						if (event.key === 'Enter') {
							event.preventDefault();
							focusNext(event.currentTarget);
						}
					}}
					onChange={(event) => {
						const text = event.target.value.trim();

						if (NUMERIC.test(text)) {
							setDraft(text);
							onChange(parse(text));
						}
					}}
					className='h-full w-full min-w-0 flex-1 bg-transparent px-3 text-lg font-semibold tabular-nums outline-none placeholder:text-muted-foreground'
				/>
				{unit ? (
					<span className='shrink-0 pr-3 text-sm text-muted-foreground' aria-hidden>
						{unit}
					</span>
				) : null}
			</div>
			{message ? (
				<p
					id={messageId}
					className={cn('text-sm text-muted-foreground', error && 'font-medium text-dimension')}
				>
					{message}
				</p>
			) : null}
		</div>
	);
}
