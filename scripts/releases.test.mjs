import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collect, formatRelease } from './releases.mjs';

const preview = {
	tag_name: 'v1.0.1-alpha.2', published_at: '2026-10-20T00:00:00Z', prerelease: true,
	body: '## Features\nNew playback controls.\n## Migration\nUse the new API.\n## Example\n```js\n// hello\n```'
};
const stable = { tag_name: 'v1.0.0', published_at: '2026-10-19T00:00:00Z' };

function mock(items, missing = '') {
	return async url => {
		if (url.startsWith('https://api.github.com/')) return Response.json(items);
		const [,name,version] = url.match(/%2f([^/]+)\/(.+)$/);
		if (name === missing) return new Response('', {status:404});
		return Response.json({name:'@slimflux/' + name,version});
	};
}

test('published prereleases lead the timeline and drafts never appear', async () => {
	const result = await collect(mock([stable, {...preview,draft:true}, preview, {...preview,tag_name:'v../invalid'}]));
	assert.deepEqual(result.map(r => r.channel), ['prerelease','stable']);
	assert.equal(result[0].version, '1.0.1-alpha.2');
	assert.deepEqual(result[0].sections.map(s => s.title), ['Features','Migration','Example']);
	assert.match(result[0].sections[2].html, /<pre><code/);
});

test('an incomplete npm publication stops deployment', async () => {
	for (const pkg of ['video-auth','video-playback','video-server']) {
		await assert.rejects(collect(mock([preview],pkg)), /unavailable/);
	}
});

test('raw markup and script URLs cannot become executable release HTML', () => {
	const result = formatRelease({...preview,body:'<script>alert(1)</script>\n[bad](javascript:alert(1))'});
	assert.doesNotMatch(result.sections[0].html, /<script|href="javascript:/i);
});

test('no published releases fails closed', async () => {
	await assert.rejects(collect(mock([])), /No published/);
});
