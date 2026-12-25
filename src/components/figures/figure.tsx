import type { ReactNode } from 'react';

type Props = {
	/** What the drawing shows, for screen readers. */
	title: string;
	viewBox: string;
	caption?: ReactNode;
	className?: string;
	children: ReactNode;
};

/** Accessible frame for an SVG drawing. Style its parts with the `figure-*` classes. */
export default function Figure({ title, viewBox, caption, className, children }: Props) {
	return (
		<figure className={className}>
			<svg role='img' aria-label={title} viewBox={viewBox} className='h-auto w-full'>
				{children}
			</svg>
			{caption ? (
				<figcaption className='mt-3 max-w-prose text-sm text-muted-foreground'>
					{caption}
				</figcaption>
			) : null}
		</figure>
	);
}
