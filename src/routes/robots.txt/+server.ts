import { getSiteConfig } from '#lib/server/siteConfig.ts';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

export const GET: RequestHandler = () => {
	const { siteOrigin } = getSiteConfig();
	const body = siteOrigin
		? `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`
		: 'User-agent: *\nDisallow: /\n';

	return new Response(body, {
		headers: {
			'content-type': 'text/plain; charset=utf-8'
		}
	});
};
