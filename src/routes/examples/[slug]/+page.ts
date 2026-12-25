import { error } from '@sveltejs/kit';
import { examples } from '#lib/content.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => {
	return examples.map((example) => ({ slug: example.slug }));
};

export const load: PageLoad = ({ params }) => {
	const entry = examples.find((example) => example.slug === params.slug);
	if (!entry) {
		throw error(404, 'Example not found');
	}
	return { entry };
};
