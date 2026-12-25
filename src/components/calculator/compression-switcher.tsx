'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const LINKS = [
	{ label: 'Static', href: '/compression-ratio/static' },
	{ label: 'Dynamic', href: '/compression-ratio/dynamic' },
];

export default function CompressionSwitcher() {
	const pathname = usePathname();

	return (
		<nav aria-label='Compression ratio type' className='inline-flex rounded-md border border-input'>
			{LINKS.map(({ label, href }) => {
				const active = pathname === href;

				return (
					<Link
						key={href}
						href={href}
						aria-current={active ? 'page' : undefined}
						className={cn(
							'flex min-h-11 items-center px-5 text-sm font-semibold transition-colors first:rounded-l-[5px] last:rounded-r-[5px]',
							active ? 'bg-foreground text-background' : 'hover:bg-accent',
						)}
					>
						{label}
					</Link>
				);
			})}
		</nav>
	);
}
