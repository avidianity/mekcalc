import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	async redirects() {
		return [
			{ source: '/compression-ratio', destination: '/compression-ratio/static', permanent: false },
			{ source: '/injector', destination: '/injector/calculator', permanent: false },
		];
	},
};

export default nextConfig;
