'use client';

import { useTheme } from 'next-themes';
import { type ComponentProps } from 'react';
import { Toaster as Sonner } from 'sonner';

type ToasterProps = ComponentProps<typeof Sonner>;

export function Toaster(props: ToasterProps) {
	const { theme = 'system' } = useTheme();

	return (
		<Sonner
			theme={theme as ToasterProps['theme']}
			toastOptions={{
				style: {
					fontFamily: 'inherit',
					background: 'hsl(var(--popover))',
					color: 'hsl(var(--popover-foreground))',
					borderColor: 'hsl(var(--border))',
				},
			}}
			{...props}
		/>
	);
}
