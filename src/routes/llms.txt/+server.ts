import { documentation, examples, homeMeta, upstream } from '#lib/content.ts';
import { evaluatedVersion, history } from '#lib/technical.ts';
import { getSiteConfig } from '#lib/server/siteConfig.ts';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

export const GET: RequestHandler = () => {
	const { siteOrigin } = getSiteConfig();
	const lines = siteOrigin ? [
		'# SlimFlux',
		'',
		'> ' + homeMeta.description,
		'',
		`The guides and local benchmark results cover v${evaluatedVersion}. Check the release archive for newer SDK versions.`,
		'',
		'## Documentation',
		'',
		...documentation.map(item => `- [${item.title}](${siteOrigin}${item.path}): ${item.description}`),
		'',
		'## Examples and evidence',
		'',
		...examples.map(item => `- [${item.title}](${siteOrigin}${item.path}): ${item.description}`),
		`- [Architecture](${siteOrigin}/architecture/)`,
		`- [Integration roles](${siteOrigin}/roles/)`,
		`- [Benchmarks and methodology](${siteOrigin}/benchmarks/)`,
		`- [Technical reference](${siteOrigin}/reference/)`,
		`- [SDK source](${upstream})`,
		'',
		'## Releases',
		'',
		...history.map(item => `- [SlimFlux v${item.version}](${siteOrigin}/releases/${item.version}/): ${item.channel}, ${item.published.slice(0, 10)}`)
	] : ['# SlimFlux preview'];
	return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
