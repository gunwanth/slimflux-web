import { getSiteConfig } from '#lib/server/siteConfig.ts';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

export const GET: RequestHandler = () => {
	const { siteOrigin } = getSiteConfig();
	// Search discovery only. Other crawlers retain the existing wildcard policy.
	const agents = ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'Googlebot', 'bingbot', '*'];
	const body = siteOrigin
		? agents.map(agent => `User-agent: ${agent}\nAllow: /`).join('\n\n') + `\n\nSitemap: ${siteOrigin}/sitemap.xml\n`
		: 'User-agent: *\nDisallow: /\n';

	return new Response(body, {
		headers: {
			'content-type': 'text/plain; charset=utf-8'
		}
	});
};
