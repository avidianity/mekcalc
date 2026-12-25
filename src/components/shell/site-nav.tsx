'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const LINKS = [
	{ label: 'Engine', href: '/', section: '/' },
	{ label: 'Displacement', href: '/engine-displacement', section: '/engine-displacement' },
	{ label: 'Gasket', href: '/gasket-volume', section: '/gasket-volume' },
	{ label: 'Compression', href: '/compression-ratio/static', section: '/compression-ratio' },
	{ label: 'Cam timing', href: '/camshaft-timing', section: '/camshaft-timing' },
	{ label: 'Piston speed', href: '/piston-speed', section: '/piston-speed' },
	{ label: 'Injector', href: '/injector/calculator', section: '/injector' },
	{ label: 'Top speed', href: '/top-speed', section: '/top-speed' },
];

export default function SiteNav() {
	const pathname = usePathname();
	const list = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const active = list.current?.querySelector<HTMLElement>('[aria-current]');

		if (list.current && active) {
			list.current.scrollLeft =
				active.offsetLeft - (list.current.clientWidth - active.offsetWidth) / 2;
		}
	}, [pathname]);

	return (
		<nav
			aria-label='Calculators'
			className='col-span-full -mx-4 min-w-0 sm:-mx-6 lg:col-span-1 lg:mx-0 lg:self-stretch'
		>
			<ul
				ref={list}
				className='relative flex h-full overflow-x-auto px-2 [scrollbar-width:none] sm:px-4 lg:px-0 [&::-webkit-scrollbar]:hidden'
			>
				{LINKS.map(({ label, href, section }) => {
					const active = section === '/' ? pathname === '/' : pathname.startsWith(section);

					return (
						<li key={href} className='shrink-0'>
							<Link
								href={href}
								aria-current={active ? 'page' : undefined}
								className={cn(
									'flex h-full min-h-11 items-center border-b-[3px] border-t-[3px] border-transparent px-3 text-sm font-medium text-muted-foreground transition-colors -outline-offset-4 hover:text-foreground',
									active && 'border-b-primary font-bold text-foreground',
								)}
							>
								{label}
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
