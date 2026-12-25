import { allSitePaths } from '#lib/content.ts';
import { getSiteConfig } from '#lib/server/siteConfig.ts';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

function escapeXml(value: string): string {
	return value.replace(/[&<>"']/g, (character) => ({
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&apos;'
	})[character]!);
}

export const GET: RequestHandler = () => {
	const { siteOrigin } = getSiteConfig();
	const urls = siteOrigin
		? allSitePaths.map((path) => `  <url><loc>${escapeXml(siteOrigin + path)}</loc></url>`).join('\n')
		: '';

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

	return new Response(xml, {
		headers: {
			'content-type': 'application/xml; charset=utf-8'
		}
	});
};
