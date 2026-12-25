import { getSiteConfig } from '#lib/server/siteConfig.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = () => {
	return getSiteConfig();
};
