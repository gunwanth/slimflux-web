import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';

const topics = {
	benchmarks: { title: 'Benchmarks', description: 'Compare encoding time, output size and playback behavior in the recorded alpha.2 evaluation.' },
	architecture: { title: 'Architecture', description: 'Follow an asset from ingestion through encoding, private storage, authorization and browser playback.' },
	roles: { title: 'Integration roles', description: 'See what backend, frontend, security and platform teams own when integrating SlimFlux.' },
	releases: { title: 'Release notes', description: 'Review the published SlimFlux release, package changes and verification scope.' },
	reference: { title: 'Technical reference', description: 'Find the upstream SDK guides, package APIs, deployment notes and verification reports.' }
};

export const entries: EntryGenerator = () => Object.keys(topics).map(topic => ({ topic }));

export const load: PageLoad = ({ params }) => {
	const topic = params.topic as keyof typeof topics;
	if (!Object.hasOwn(topics, topic)) error(404, 'Page not found');
	return { topic, ...topics[topic] };
};
