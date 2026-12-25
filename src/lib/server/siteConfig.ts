export interface SiteConfig {
	siteOrigin: string | null;
	gtmId: string | null;
}

export function getSiteConfig(): SiteConfig {
	const rawSiteUrl = process.env.SITE_URL;
	const site = rawSiteUrl ? new URL(rawSiteUrl) : null;
	if (
		site &&
		(!['http:', 'https:'].includes(site.protocol) ||
			site.username ||
			site.password ||
			site.pathname !== '/' ||
			site.search ||
			site.hash)
	) {
		throw new Error('SITE_URL must be an HTTP(S) origin, without a path or credentials.');
	}

	const rawGtmId = process.env.GTM_ID || null;
	if (rawGtmId && !/^GTM-[A-Z0-9]+$/.test(rawGtmId)) {
		throw new Error('Invalid GTM_ID.');
	}

	return {
		siteOrigin: site ? site.origin : null,
		gtmId: rawGtmId
	};
}
