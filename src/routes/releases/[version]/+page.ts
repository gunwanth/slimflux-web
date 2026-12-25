import { error } from '@sveltejs/kit';
import { history } from '#lib/technical.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => history.map(({version}) => ({ version }));
export const load: PageLoad = ({ params }) => {
	const item = history.find(entry => entry.version === params.version);
	if (!item) error(404, 'Release not found');
	return { item };
};
