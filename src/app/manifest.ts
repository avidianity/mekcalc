import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'MekCalc',
		short_name: 'MekCalc',
		description: 'Calculators for building 4-stroke motorcycle engines.',
		start_url: '/',
		display: 'standalone',
		background_color: '#d9dee1',
		theme_color: '#d9dee1',
		icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
	};
}
