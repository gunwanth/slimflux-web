import { release } from '#lib/technical.ts';
import { getSiteConfig } from '#lib/server/siteConfig.ts';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

export const GET: RequestHandler = () => Response.json({
	siteOrigin: getSiteConfig().siteOrigin,
	worker: 'slimflux',
	builtAt: new Date().toISOString(),
	version: release.version,
	channel: release.channel,
	releaseUrl: release.url,
	commit: process.env.WORKERS_CI_COMMIT_SHA || null
});
