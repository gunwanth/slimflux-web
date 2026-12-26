import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({
				pages: 'dist',
				assets: 'dist',
				fallback: undefined,
				precompress: false,
				strict: true
			}),
			prerender: {
				entries: ['*', '/robots.txt', '/sitemap.xml', '/llms.txt', '/build-info.json']
			}
		})
	]
});
