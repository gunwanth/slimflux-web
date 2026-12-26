import releases from './releases.json';

export interface ReleaseEntry {
	version: string;
	channel: string;
	title: string;
	published: string;
	url: string;
	sections: { id: string; title: string; html: string; summary: string }[];
	highlights: string[][];
	peers?: { bullmq?: string; hlsJs?: string };
}

export const history: ReleaseEntry[] = releases;
export const release = history[0];
export const previousRelease = history[1] ?? null;
export const evaluatedVersion = '0.1.0-alpha.2';
export const releasePeers = {
	bullmq: release.peers?.bullmq ?? '^6.9.0',
	hlsJs: release.peers?.hlsJs ?? '^1.7.5'
};
export const featured = release.version === evaluatedVersion ? [
		['Encoding limits', 'ES modules and CommonJS now share job limits and disk reservations in the same server process.'],
		['Media caching', 'Signed playback can cache initialization files alongside segments. Viewer checks still apply. Playlists and keys bypass the cache.'],
		['Error handling', 'Public API and configuration errors include a code and a retryable flag, so your app can distinguish a temporary failure from a setup issue.']
	] : release.highlights;

export function installCommands(version: string) {
	return {
		server: `npm install --include=optional @slimflux/video-server@${version} @slimflux/video-auth@${version}`,
		browser: `npm install @slimflux/video-playback@${version} hls.js@${releasePeers.hlsJs}`
	};
}
export const stages = [
	{ name: 'Ingest', owner: 'Application / API', detail: 'Authenticate the uploader, reserve an asset ID, and accept a local file or raw upload stream. For resumable uploads, reconcile the saved offset before accepting more data.' },
	{ name: 'Encode', owner: 'Video server / worker', detail: 'Probe the source, then use FFmpeg to create aligned renditions without upscaling. Use a direct Node.js process or a separate queue worker for background jobs.' },
	{ name: 'Store', owner: 'Private media storage', detail: 'Write media under its asset ID and publish the master playlist last. Use local disk or a supported object-store adapter. Keep optional encryption keys in private key storage.' },
	{ name: 'Authorize', owner: 'Application / video auth', detail: 'Check entitlement on session creation and protected requests. Route playlist, initialization file, segment, and optional key requests through the gateway.' },
	{ name: 'Play', owner: 'Browser / video playback', detail: 'Attach native HLS or hls.js to the video element. Renew the playback session while keeping the manifest URL stable. Let the browser adapt to available bandwidth.' }
];

export const roles = [
	{ name: 'Backend developer', pkg: '@slimflux/video-server', detail: 'Own upload authorization, asset IDs, and where encoded output is written. Choose a direct encode for a first integration or a worker for longer jobs.', href: '/docs/prepare-private-hls/' },
	{ name: 'Application security', pkg: '@slimflux/video-auth', detail: 'Own identity, viewer entitlement, secret storage, and revocation policy. Connect these checks to the playback gateway.', href: '/docs/authorize-viewers/' },
	{ name: 'Frontend developer', pkg: '@slimflux/video-playback', detail: 'Own the video element, playback errors, accessibility, and cleanup. Send the asset ID to your session endpoint.', href: '/docs/play-in-browser/' },
	{ name: 'Platform operator', pkg: 'Storage / workers / Redis', detail: 'Size staging storage, track queue health, and verify recovery and private delivery on the deployment target.', href: '/reference/#operations' }
];

export const sourceGroups = [
	{ id: 'integration', title: 'Integration and package APIs', files: [
		['SDK overview', 'README.md'], ['Integration guide', 'docs/INTEGRATION.md'], ['Package and request map', 'docs/API.md'],
		['Video server', 'packages/server/README.md'], ['Video authorization', 'packages/auth/README.md'], ['Browser player', 'packages/playback/README.md'], ['SDK examples', 'examples/README.md']
	] },
	{ id: 'operations', title: 'Architecture and operations', files: [
		['Background workers', 'deploy/README.md'], ['Storage choices', 'docs/STORAGE.md'], ['State flows and recovery', 'docs/STATE-FLOWS.md'],
		['Production readiness', 'docs/PRODUCTION.md'], ['Security reporting', 'SECURITY.md']
	] },
	{ id: 'evidence', title: 'Release and verification', files: [
		['Release process', 'docs/RELEASE.md'], ['Verification status', 'docs/STATUS.md'],
		['Evaluation procedures', 'docs/EVALS.md'], ['Performance notes', 'docs/PERFORMANCE.md'], ['Adoption reporting', 'docs/ADOPTION.md']
	] }
];
