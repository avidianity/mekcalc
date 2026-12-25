import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import '@/app/globals.css';
import EngineBar from '@/components/engine/engine-bar';
import EngineDialogs from '@/components/engine/engine-dialogs';
import SessionSync from '@/components/shell/session-sync';
import SiteHeader from '@/components/shell/site-header';
import { Toaster } from '@/components/ui/sonner';

const archivo = Archivo({
	variable: '--font-archivo',
	subsets: ['latin'],
	axes: ['wdth'],
});

export const metadata: Metadata = {
	title: { default: 'MekCalc', template: '%s | MekCalc' },
	description:
		'Calculators for building 4-stroke motorcycle engines: displacement, compression, cam timing, piston speed, injectors and gearing.',
	appleWebApp: { title: 'MekCalc', capable: true },
};

export const viewport: Viewport = {
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#d9dee1' },
		{ media: '(prefers-color-scheme: dark)', color: '#202427' },
	],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang='en' className={archivo.variable} suppressHydrationWarning>
			<body className='min-h-dvh'>
				<ThemeProvider
					attribute='class'
					defaultTheme='system'
					enableSystem
					disableTransitionOnChange
				>
					<SessionSync />
					<SiteHeader />
					<EngineBar />
					{children}
					<EngineDialogs />
					<Toaster />
				</ThemeProvider>
			</body>
		</html>
	);
}
