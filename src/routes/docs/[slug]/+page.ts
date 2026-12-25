import { error } from '@sveltejs/kit';
import { documentation } from '#lib/content.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => {
	return documentation.map((guide) => ({ slug: guide.slug }));
};

export const load: PageLoad = ({ params }) => {
	const entry = documentation.find((guide) => guide.slug === params.slug);
	if (!entry) {
		throw error(404, 'Guide not found');
	}
	return { entry };
};
