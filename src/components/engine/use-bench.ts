import { type Bench, isPristine, sameValues, useSpec } from '@/store/spec';
import { useAuth } from '@/store/auth';

/** The engine being worked on, and how it compares with the saved one. */
export function useBench() {
	const { name, values, link: storedLink, ready } = useSpec();
	const userId = useAuth((state) => state.user?.id);
	const link = storedLink?.userId === userId ? storedLink : null;
	const pristine = isPristine(values);

	return {
		name,
		values,
		/** Set when the bench holds a saved engine of the signed-in user. */
		link,
		ready,
		empty: pristine && !link && !name,
		unsaved: link ? !sameValues(values, link.saved) : !pristine,
	};
}

/** Puts back what `load` replaced. */
export const undoLoad = (previous: Bench) => ({
	label: 'Undo',
	onClick: () => {
		useSpec.getState().load(previous);
	},
});
