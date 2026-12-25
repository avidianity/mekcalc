import { toast } from 'sonner';
import { saveEngine } from '@/lib/engines';
import { type EngineLink, type SpecValues, useSpec } from '@/store/spec';

type Engine = { name: string; values: SpecValues };

/**
 * Saves an engine and links the bench to it. Pass `link` to overwrite the engine it points to.
 * Resolves to false when saving failed, in which case the bench is left as it was.
 */
export async function save(userId: string, { name, values }: Engine, link: EngineLink | null) {
	try {
		const { id, queued } = await saveEngine(userId, link?.id ?? null, name, values);

		useSpec.setState({ name, link: { id, userId, saved: values } });

		if (!queued) {
			toast.success(`Saved ${name}`);
			return true;
		}

		toast(`Saved ${name} on this device. It uploads once you are online.`);
		queued.catch((error) => {
			console.error('Queued save was refused:', error);

			if (useSpec.getState().link?.id === id) {
				useSpec.setState({ link });
			}

			toast.error(`${name} was not saved to your account. Save it again.`);
		});

		return true;
	} catch (error) {
		console.error('Save failed:', error);
		toast.error(
			(error as { code?: string }).code === 'permission-denied'
				? 'Your account is not allowed to save engines.'
				: 'Not saved. Check your connection, then try again.',
		);

		return false;
	}
}
