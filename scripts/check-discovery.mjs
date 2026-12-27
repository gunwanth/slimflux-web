import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const read = path => readFileSync(join('dist', path), 'utf8');
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '';
const robots = read('robots.txt');
const directory = read('llms.txt');
const buildInfo = JSON.parse(read('build-info.json'));
const socialImagePath = '/media/slimflux-social.png';
const socialImage = readFileSync(join('dist', socialImagePath.slice(1)));
assert.equal(socialImage.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Social card must be a PNG');
assert.equal(socialImage.readUInt32BE(16), 1200, 'Wrong social card width');
assert.equal(socialImage.readUInt32BE(20), 627, 'Wrong social card height');
assert.equal(buildInfo.siteOrigin, origin || null, 'Deployment marker has the wrong public origin');
assert.equal(buildInfo.worker, 'slimflux', 'Deployment marker has the wrong Worker');
assert(Number.isFinite(Date.parse(buildInfo.builtAt)), 'Invalid deployment timestamp');
const sitemap = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const files = readdirSync('dist', { recursive: true }).filter(file => /(^|[\\/])index\.html$/.test(file));
const paths = files.map(file => '/' + file.replaceAll('\\', '/').slice(0, -10));
assert(paths.includes('/') && paths.includes('/docs/faq/'), 'Missing site pages');
const titles = new Set();
const descriptions = new Set();
const linked = new Set(['/']);
for (const [i, file] of files.entries()) {
	const html = read(file);
	const path = paths[i];
	const head = html.split('</head>')[0];
	const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
	const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
	assert(title && !titles.has(title), 'Missing or duplicate title on ' + path);
	assert(description && !descriptions.has(description), 'Missing or duplicate description on ' + path);
	titles.add(title);
	descriptions.add(description);
	assert.equal(html.match(/<h1[\s>]/g)?.length, 1, 'Expected one H1 on ' + path);
	for (const [, link] of html.matchAll(/<a\s[^>]*?href="(\/[^"#?]*)/g)) {
		if (!link.endsWith('/')) continue;
		assert(paths.includes(link), 'Broken link on ' + path + ' to ' + link);
		linked.add(link);
	}
	if (!origin) {
		assert(head.includes('content="noindex"') && !head.includes('rel="canonical"'), path);
		continue;
	}
	const url = origin + path;
	assert(!head.includes('noindex') && head.includes('rel="canonical" href="' + url + '"'), path);
	assert(head.includes('property="og:url" content="' + url + '"'), path);
	assert(head.includes('property="og:image" content="' + origin + socialImagePath + '"'), 'Missing public social image on ' + path);
	const data = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
	assert(data, 'Missing structured data on ' + path);
	const graph = JSON.parse(data[1])['@graph'];
	assert(graph.some(node => node.url === url && node['@id'] === url + '#page'), path);
	if (path === '/docs/faq/') {
		const questions = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
		assert(questions.length > 0 && questions.every(q => html.split('</head>')[1].includes(q.name)), 'FAQ markup mismatch');
	}
}
assert.deepEqual([...linked].sort(), [...paths].sort(), 'Unlinked HTML pages');
assert.deepEqual(sitemap.sort(), origin ? paths.map(path => origin + path).sort() : [], 'Sitemap mismatch');
if (origin) {
	assert(robots.includes('Sitemap: ' + origin + '/sitemap.xml') && !robots.includes('Disallow: /'));
	assert(directory.includes(origin + '/docs/api/'));
} else {
	assert(robots.includes('Disallow: /') && !directory.includes('https://'));
}
console.log('Discovery checks passed for ' + paths.length + ' pages (' + (origin || 'preview') + ')');
