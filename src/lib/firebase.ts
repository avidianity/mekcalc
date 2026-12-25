import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

const firebaseConfig = {
	apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
	authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
	storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
	appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
	measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

/** Without credentials the calculators still work; only accounts and saving are unavailable. */
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export type Firebase = {
	auth: Auth;
	database: Firestore;
	authModule: typeof import('firebase/auth');
	firestoreModule: typeof import('firebase/firestore');
};

let firebase: Promise<Firebase> | null = null;

async function load(): Promise<Firebase> {
	const [{ initializeApp }, authModule, firestoreModule] = await Promise.all([
		import('firebase/app'),
		import('firebase/auth'),
		import('firebase/firestore'),
	]);
	const app = initializeApp(firebaseConfig);

	if (firebaseConfig.measurementId) {
		import('firebase/analytics')
			.then(async ({ getAnalytics, isSupported }) => {
				if (await isSupported()) {
					getAnalytics(app);
				}
			})
			.catch((error) => console.error('Analytics failed to start:', error));
	}

	return {
		auth: authModule.getAuth(app),
		// Keeps a copy on the device, so saved engines open and save without a connection.
		database: firestoreModule.initializeFirestore(app, {
			localCache: firestoreModule.persistentLocalCache({
				tabManager: firestoreModule.persistentMultipleTabManager(),
			}),
		}),
		authModule,
		firestoreModule,
	};
}

/** Loads Firebase on first use, in the browser only, so it stays out of the initial bundle. */
export function getFirebase() {
	firebase ??= load().catch((error) => {
		firebase = null;
		throw error;
	});

	return firebase;
}

/**
 * Starts a Firebase listener once Firebase has loaded. The returned function stops it,
 * also when Firebase is still loading.
 */
export function listen(
	start: (firebase: Firebase) => () => void,
	onError: (error: unknown) => void,
) {
	let cancelled = false;
	let stop: (() => void) | undefined;

	getFirebase()
		.then((loaded) => {
			if (!cancelled) {
				stop = start(loaded);
			}
		})
		.catch((error) => {
			if (!cancelled) {
				onError(error);
			}
		});

	return () => {
		cancelled = true;
		stop?.();
	};
}
