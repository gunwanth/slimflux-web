import { questions } from './handbook.ts';
import { upstream, type PageMeta } from './content.ts';
import { evaluatedVersion, history, release } from './technical.ts';

export function structuredData(origin: string, { path, title, description }: PageMeta) {
	const url = origin + path;
	const home = origin + '/';
	const isFaq = path === '/docs/faq/';
	const archive = history.find(item => path === '/releases/' + item.version + '/');
	const listing = ['/docs/', '/examples/', '/releases/', '/reference/'].includes(path);
	const type = path === '/' ? 'WebPage' : isFaq ? 'FAQPage' : listing ? 'CollectionPage' : 'TechArticle';
	const version = archive?.version ?? (path.startsWith('/docs/') || path.startsWith('/examples/') ||
		path === '/benchmarks/' ? evaluatedVersion : release.version);
	const sdk = {
		'@type': 'SoftwareSourceCode', '@id': home + '#sdk-' + version,
		name: 'SlimFlux', programmingLanguage: 'TypeScript', version,
		codeRepository: upstream, license: upstream + '/blob/v' + version + '/LICENSE',
		description: 'Open-source SDK for adaptive HLS encoding, viewer authorization and browser playback.',
		url: home
	};
	const website = { '@type': 'WebSite', '@id': home + '#website', name: 'SlimFlux', url: home, inLanguage: 'en' };
	const page = {
		'@type': type, '@id': url + '#page', name: title, description, url, inLanguage: 'en',
		isPartOf: { '@id': website['@id'] }, about: { '@id': sdk['@id'] },
		...(type === 'TechArticle' ? { headline: title } : {}),
		...(archive ? { datePublished: archive.published, citation: archive.url } : {}),
		...(path === '/benchmarks/' ? { citation: upstream + '/blob/v' + evaluatedVersion + '/docs/ALPHA-2.md' } : {}),
		...(isFaq ? { mainEntity: questions.map(([name, text]) => ({
			'@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text }
		})) } : {})
	};
	const graph: object[] = [website, sdk, page];
	if (path !== '/') {
		const crumbs = [{ name: 'SlimFlux', item: home }];
		for (const [prefix, name] of [['/docs/', 'Documentation'], ['/examples/', 'Examples'], ['/releases/', 'Releases']]) {
			if (path.startsWith(prefix) && path !== prefix) crumbs.push({ name, item: origin + prefix });
		}
		crumbs.push({ name: title.split(' | ')[0], item: url });
		graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((crumb, i) =>
			({ '@type': 'ListItem', position: i + 1, ...crumb })) });
	}
	return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}
