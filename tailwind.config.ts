import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
	darkMode: ['class'],
	content: ['./src/**/*.{ts,tsx}'],
	theme: {
		extend: {
			fontFamily: {
				sans: ['var(--font-archivo)', 'system-ui', 'sans-serif'],
			},
			colors: {
				background: token('background'),
				foreground: token('foreground'),
				card: { DEFAULT: token('card'), foreground: token('card-foreground') },
				popover: { DEFAULT: token('popover'), foreground: token('popover-foreground') },
				field: token('field'),
				primary: { DEFAULT: token('primary'), foreground: token('primary-foreground') },
				secondary: { DEFAULT: token('secondary'), foreground: token('secondary-foreground') },
				muted: { DEFAULT: token('muted'), foreground: token('muted-foreground') },
				accent: { DEFAULT: token('accent'), foreground: token('accent-foreground') },
				destructive: {
					DEFAULT: token('destructive'),
					foreground: token('destructive-foreground'),
				},
				border: token('border'),
				input: token('input'),
				ring: token('ring'),
				metal: { DEFAULT: token('metal'), shade: token('metal-shade') },
				dimension: token('dimension'),
				straw: token('straw'),
				bronze: token('bronze'),
				violet: token('violet'),
				blue: token('blue'),
			},
			borderRadius: {
				lg: 'calc(var(--radius) + 4px)',
				md: 'var(--radius)',
				sm: 'calc(var(--radius) - 2px)',
			},
		},
	},
	plugins: [animate],
} satisfies Config;
