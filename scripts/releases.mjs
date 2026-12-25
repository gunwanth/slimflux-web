import MarkdownIt from 'markdown-it';

const repo = 'gunwanth/SlimFlux';
const packages = ['video-server', 'video-auth', 'video-playback'];
const md = new MarkdownIt({ html: false }).disable('image');
const tag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

export function published(items) {
	return items.filter(item => !item.draft && item.published_at && tag.test(item.tag_name))
		.sort((a,b) => Date.parse(b.published_at) - Date.parse(a.published_at));
}

export function formatRelease(item) {
	const version = item.tag_name.slice(1);
	const channel = item.prerelease || version.includes('-') ? 'prerelease' : 'stable';
	const title = item.name?.trim() || 'SlimFlux ' + version;
	const body = item.body?.trim() || title;
	const blocks = [];
	let current = { title: 'Release notes', text: '' };
	let fence = '';
	for (const line of body.split(/\r?\n/)) {
		const delimiter = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
		if (delimiter) fence = !fence ? delimiter : delimiter.startsWith(fence) ? '' : fence;
		const heading = !fence && line.match(/^#{1,3}\s+(.+)/);
		if (heading) {
			if (current.text.trim()) blocks.push(current);
			current = { title: heading[1].trim(), text: '' };
		} else current.text += line + '\n';
	}
	if (current.text.trim()) blocks.push(current);
	if (!blocks.length) blocks.push({ title: 'Release notes', text: body });
	const sections = blocks.map(({ title, text }, i) => ({
		id: 'notes-' + (i + 1), title, html: md.render(text),
		summary: text.trim().split(/\n/)[0].replace(/^[-*+] /,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*`]/g,'').replace(/^(.{1,195}[.!?])\s.*$/, '$1').replace(/^(.{1,195})\s.{5,}$/, '$1…')
	}));
	return { version, channel, title, published: item.published_at,
		url: 'https://github.com/' + repo + '/releases/tag/' + item.tag_name,
		sections, highlights: sections.slice(0,3).map(s => [s.title,s.summary]) };
}

export async function collect(request = fetch) {
	const items = [];
	for (let page = 1;; page++) {
		const headers = process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {};
		const result = await request('https://api.github.com/repos/' + repo + '/releases?per_page=100&page=' + page, { headers, signal: AbortSignal.timeout(30000) });
		if (!result.ok) throw new Error('GitHub releases HTTP ' + result.status);
		const batch = await result.json();
		items.push(...batch);
		if (batch.length < 100) break;
	}
	const releases = published(items).map(formatRelease);
	if (!releases.length) throw new Error('No published SDK release found');
	const latest = releases[0];
	await Promise.all(packages.map(async name => {
		const pkg = '@slimflux/' + name;
		const result = await request('https://registry.npmjs.org/@slimflux%2f' + name + '/' + latest.version, {signal: AbortSignal.timeout(30000)});
		if (!result.ok) throw new Error(pkg + '@' + latest.version + ' unavailable, HTTP ' + result.status);
		const meta = await result.json();
		if (meta.name !== pkg || meta.version !== latest.version) throw new Error('Unexpected npm metadata for ' + pkg);
	}));
	return releases;
}
