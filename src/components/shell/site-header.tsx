import Image from 'next/image';
import Link from 'next/link';
import logo from '@/assets/mektune.png';
import AccountButton from '@/components/shell/account-button';
import SiteNav from '@/components/shell/site-nav';
import ThemeToggle from '@/components/shell/theme-toggle';

export default function SiteHeader() {
	return (
		<header className='border-b bg-card'>
			<div className='mx-auto grid max-w-7xl grid-cols-[auto_1fr] items-center gap-x-6 px-4 sm:px-6 lg:grid-cols-[auto_1fr_auto]'>
				<Link href='/' className='my-2 rounded-sm' aria-label='MekCalc home'>
					<Image src={logo} alt='MekTune' priority className='h-11 w-auto' />
				</Link>
				<div className='flex items-center justify-self-end lg:order-last'>
					<ThemeToggle />
					<AccountButton />
				</div>
				<SiteNav />
			</div>
		</header>
	);
}
