import { history, release, evaluatedVersion, installCommands } from './technical.ts';
import { quickstart, referenceGuides } from './handbook.ts';
export const upstream = 'https://github.com/gunwanth/SlimFlux';
export const upstreamSource = `${upstream}/blob/v${evaluatedVersion}/`;

export interface NavLink {
	href: string;
	label: string;
	event?: string;
	external?: boolean;
	badge?: boolean;
}

export const navLinks: NavLink[] = [
	{ href: '/docs/', label: 'Docs', event: 'docs_open' },
	{ href: '/examples/', label: 'Examples' },
	{ href: '/architecture/', label: 'Architecture' },
	{ href: '/benchmarks/', label: 'Benchmarks' },
	{ href: '/releases/', label: 'Releases' },
];

export const footerLinks: NavLink[] = [
	{ href: '/docs/', label: 'Docs' },
	{ href: '/examples/', label: 'Examples' },
	{ href: upstream, label: 'GitHub' },
	{ href: 'https://www.npmjs.com/package/@slimflux/video-server', label: 'npm' },
	{ href: `${upstreamSource}LICENSE`, label: 'MIT License' }
];

export interface PageMeta {
	path: string;
	title: string;
	description: string;
}

export const homeMeta: PageMeta = {
	path: '/',
	title: 'SlimFlux | Open-source TypeScript SDK for private HLS video',
	description:
		'SlimFlux converts video to adaptive HLS, checks viewer access and plays video in the browser. Run the TypeScript SDK on your own infrastructure.'
};

export const docsHome: PageMeta = {
	path: '/docs/',
	title: 'SlimFlux documentation | Private HLS setup and API guides',
	description:
		'Prepare private HLS, authorize viewers, and play video in the browser with the SlimFlux SDK.'
};

export const examplesHome: PageMeta = {
	path: '/examples/',
	title: 'SlimFlux examples | Private course video and React playback',
	description:
		'Follow a private course video through the SDK or mount a private HLS player in React.'
};

export interface InstallTarget {
	id: string;
	tabId: string;
	tabLabel: string;
	heading: string;
	copyAriaLabel: string;
	command: string;
}

const { server: installServer, browser: installBrowser } = installCommands(evaluatedVersion);
const current = installCommands(release.version);

export const installTargets: InstallTarget[] = [
	{
		id: 'backend',
		tabId: 'backend-tab',
		tabLabel: 'Server / Auth',
		heading: 'Server / Auth · npm',
		copyAriaLabel: 'Copy server and auth install command',
		command: current.server
	},
	{
		id: 'browser',
		tabId: 'browser-tab',
		tabLabel: 'Browser',
		heading: 'Browser · npm',
		copyAriaLabel: 'Copy browser install command',
		command: current.browser
	}
];

export type ContentBlock =
	| { type: 'checklist' | 'faq' | 'compatibility' }
	| { type: 'prose'; html: string }
	| { type: 'list'; items: string[] }
	| { type: 'contracts'; items: { term: string; descriptionHtml: string }[] }
	| { type: 'lessonFlow'; items: { href: string; label: string; description: string }[] }
	| { type: 'code'; label: string; code: string };

export interface DocSection {
	id: string;
	title: string;
	blocks: ContentBlock[];
}

export interface DocEntry {
	slug: string;
	path: string;
	title: string;
	part: string;
	description: string;
	package?: string;
	sections: DocSection[];
}

export function sectionId(title: string): string {
	return title
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/-$/, '');
}

function makeSection(title: string, blocks: ContentBlock[]): DocSection {
	return { id: sectionId(title), title, blocks };
}

export const encodeSnippet = `import { assetId } from '@slimflux/video-auth';
import { doctor, local, processVideo } from '@slimflux/video-server';

const input = process.argv[2];
if (!input) throw new Error('Pass a video file path.');

await doctor();
const result = await processVideo({
  input,
  assetId: assetId(),
  storage: local('./private-media'),
});

console.log(result.assetId, result.manifest);
console.table(result.levels);`;

const gatewaySnippet = `import { sessions } from '@slimflux/video-auth';
import { localPlayback } from '@slimflux/video-auth/local';
import { rateLimit } from '@slimflux/video-auth/edge';

export function createGateway({ secret, identify, canView, clientKey }) {
  return localPlayback('./private-media', {
    layout: 'direct',
    auth: sessions(secret),
    identify,
    canView,
    guard: rateLimit({ clientKey }),
    ttlSeconds: 900,
  });
}`;

export const playerSnippet = `import { mount } from '@slimflux/video-playback';

export function startPlayer(video, assetId, signal) {
  return mount(video, {
    signal,
    async refresh() {
      const response = await fetch('/session/' + encodeURIComponent(assetId), {
        method: 'POST',
        credentials: 'same-origin',
        signal,
      });
      if (!response.ok) {
        throw new Error('Playback session failed (' + response.status + ')');
      }
      return response.json();
    },
  });
}`;

const lessonViewSnippet = `import { startPlayer } from './player.js';

export function attachLesson(video, assetId, showPlaybackError) {
  const abort = new AbortController();
  const pending = startPlayer(video, assetId, abort.signal);
  void pending.catch(() => {
    if (!abort.signal.aborted) showPlaybackError();
  });

  return () => {
    abort.abort();
    void pending.then(player => player.destroy(), () => {});
  };
}`;

const reactSnippet = `'use client';
import { useEffect, useRef, useState } from 'react';
import { startPlayer } from './player.js';

function AssetPlayer({ assetId }) {
  const video = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    const pending = startPlayer(video.current, assetId, abort.signal);
    pending.catch(() => {
      if (!abort.signal.aborted) setError(true);
    });
    return () => {
      abort.abort();
      void pending.then(player => player.destroy(), () => {});
    };
  }, [assetId]);

  return (
    <>
      <video ref={video} controls playsInline aria-label="Lesson video" />
      {error && <p role="alert">Playback could not start.</p>}
    </>
  );
}

export function LessonPlayer({ assetId }) {
  return <AssetPlayer key={assetId} assetId={assetId} />;
}`;

export const guides: DocEntry[] = [
	{
		slug: 'prepare-private-hls',
		path: '/docs/prepare-private-hls/',
		title: 'Prepare private HLS',
		part: 'Prepare',
		description:
			'Encode a source file into adaptive HLS on Node.js and store the playlists and segments in a private directory.',
		package: '@slimflux/video-server',
		sections: [
			makeSection('Prerequisites', [
				{
					type: 'prose',
					html: `Use Node.js 22+ on a <a href="${upstreamSource}README.md#compatibility">supported host</a>, a source MP4 you can process, and a writable directory outside your public web root. Install the SDK in your backend project with optional dependencies enabled so the native media tools can be installed.`
				},
				{ type: 'code', label: 'Backend install command', code: installServer }
			]),
			makeSection('Encode a source file', [
				{
					type: 'prose',
					html: 'Save the script as <code>encode.mjs</code>. It checks native tool availability, assigns an asset ID, and encodes the input to local storage. Run the command from your backend project directory.'
				},
				{ type: 'code', label: 'encode.mjs', code: encodeSnippet },
				{ type: 'code', label: 'Encode command', code: 'node encode.mjs source.mp4' }
			]),
			makeSection('Keep the output private', [
				{
					type: 'prose',
					html: "Save the returned <code>assetId</code> in your application. The manifest is an object key, typically <code>&lt;assetId&gt;/master.m3u8</code>, under <code>./private-media</code>. Point the gateway at the same directory using <code>layout: 'direct'</code>. Use an absolute path in both services if their working directories differ."
				},
				{
					type: 'prose',
					html: `Verify that the master playlist and rendition files exist on disk. Keep the directory outside public file serving. This walkthrough uses authorization at the gateway. For optional media encryption and private key storage, see the <a href="${upstreamSource}packages/server/README.md#encrypt-private-video">server encryption guide</a>.`
				}
			])
		]
	},
	{
		slug: 'authorize-viewers',
		path: '/docs/authorize-viewers/',
		title: 'Authorize viewers',
		part: 'Authorize',
		description:
			'Connect SlimFlux playback sessions to your login and entitlement checks, then route HLS requests through a trusted gateway.',
		package: '@slimflux/video-auth',
		sections: [
			makeSection('Supply access policy', [
				{
					type: 'prose',
					html: 'Start with the asset and directory from <a href="/docs/prepare-private-hls/">Prepare private HLS</a>. Use your existing login and asset permissions. Your application supplies these values to the gateway:'
				},
				{
					type: 'contracts',
					items: [
						{
							term: '<code>secret</code>',
							descriptionHtml:
								'A stable server-only <code>Uint8Array</code> with at least 32 random bytes from your secret store.'
						},
						{
							term: '<code>identify(request)</code>',
							descriptionHtml:
								'Verify the existing application login and return the user ID or <code>null</code>.'
						},
						{
							term: '<code>canView(subject, asset, sessionId?)</code>',
							descriptionHtml:
								'Return true only for a viewer currently entitled to the asset. Check revocation when a session ID is present.'
						},
						{
							term: '<code>clientKey(request)</code>',
							descriptionHtml:
								'Derive a stable identifier from trusted server or gateway metadata for request limits.'
						}
					]
				}
			]),
			makeSection('Mount the gateway', [
				{
					type: 'prose',
					html: 'Create the gateway once per process. Forward matching Fetch API <code>Request</code> objects to it and preserve its response status, headers, and body, including <code>Set-Cookie</code>. Use same-origin HTTPS in production. The exact framework adapter belongs to your application.'
				},
				{ type: 'code', label: 'gateway.mjs', code: gatewaySnippet }
			]),
			makeSection('Verify access', [
				{
					type: 'list',
					items: [
						'<code>POST /session/&lt;assetId&gt;</code> creates a playback session for an eligible user.',
						'<code>GET /&lt;assetId&gt;/master.m3u8</code> and subsequent playlist or segment requests go through the gateway.',
						'Check that a signed-out user and a signed-in user without entitlement cannot obtain a session or fetch the media. Confirm an eligible viewer can do both.'
					]
				},
				{
					type: 'prose',
					html: `If you enable encrypted output, wire the <a href="${upstreamSource}packages/auth/README.md#serve-a-private-video">key lookup and key route</a> as well.`
				}
			])
		]
	},
	{
		slug: 'play-in-browser',
		path: '/docs/play-in-browser/',
		title: 'Play video in the browser',
		part: 'Play',
		description:
			'Mount a private HLS player in your frontend and let SlimFlux renew playback sessions through your application gateway.',
		package: '@slimflux/video-playback',
		sections: [
			makeSection('Install the player', [
				{
					type: 'prose',
					html: 'Install the browser package in a bundled frontend. Include <code>hls.js</code> for browsers that use Media Source Extensions. Native HLS is used where supported. The server encoder stays in your Node.js backend.'
				},
				{ type: 'code', label: 'Browser install command', code: installBrowser }
			]),
			makeSection('Request a playback session', [
				{
					type: 'prose',
					html: 'Save this module as <code>player.js</code>. Call <code>startPlayer</code> with the video element and your saved asset ID. The same-origin session route from <a href="/docs/authorize-viewers/">Authorize viewers</a> returns <code>manifest</code> and <code>expiresAt</code> in Unix milliseconds and sets the session cookie.'
				},
				{ type: 'code', label: 'player.js', code: playerSnippet }
			]),
			makeSection('Attach and clean up', [
				{
					type: 'prose',
					html: 'Use native video controls and start without autoplay. Add a caption track for content that needs captions. Pass your video element, asset ID and error handler to <code>attachLesson</code>. Call its returned function when your view closes.'
				},
				{
					type: 'code',
					label: 'Video element',
					code: '<video id="lesson" controls playsinline aria-label="Lesson video"></video>'
				},
				{ type: 'code', label: 'lesson-view.js', code: lessonViewSnippet },
				{
					type: 'prose',
					html: `Check that playback starts for an eligible viewer and keeps working after the initial session renews. Renewal should continue to use the same resolved manifest URL. See the <a href="${upstreamSource}packages/playback/README.md#session-endpoint">playback session contract</a>.`
				}
			]),
			makeSection('Troubleshoot playback', [
				{
					type: 'prose',
					html: 'If the session request fails, check the viewer’s login and asset entitlement. If the session succeeds but the manifest fails, verify that the browser sends the cookie and that the gateway uses the same storage directory and layout as the encoder. If the manifest loads but playback stalls, inspect the failed rendition or segment request and confirm it reaches the gateway.'
				}
			])
		]
	}
];

export const documentation = [quickstart, ...guides, ...referenceGuides];
export const examples: DocEntry[] = [
	{
		slug: 'private-course',
		path: '/examples/private-course/',
		title: 'Members-only course video',
		part: 'End to end',
		description:
			'Use the three SDK packages to prepare a lesson, check course membership, and play it for an eligible viewer.',
		sections: [
			makeSection('Map the flow', [
				{
					type: 'lessonFlow',
					items: [
						{
							href: guides[0].path,
							label: 'Prepare the lesson',
							description:
								'Encode the instructor’s source video and store the returned asset ID against the lesson.'
						},
						{
							href: guides[1].path,
							label: 'Check membership',
							description:
								'Resolve a viewer from your login session and look up entitlement to the course containing the requested asset.'
						},
						{
							href: guides[2].path,
							label: 'Play the lesson',
							description:
								'Pass the lesson’s asset ID to the browser player and let it request and renew its session.'
						}
					]
				}
			]),
			makeSection('Wire the application', [
				{
					type: 'prose',
					html: 'Store the encoded asset ID on the lesson record. In the gateway’s entitlement check, look up the lesson by asset ID and verify enrollment for the authenticated viewer. Pass the stored asset ID to the lesson component so it can request the same-origin playback session.'
				},
				{
					type: 'prose',
					html: 'Use the <a href="/examples/react-player/">React player example</a> for the frontend lifecycle, including cleanup when the lesson changes.'
				}
			]),
			makeSection('Check the result', [
				{
					type: 'prose',
					html: 'Compare signed-out, signed-in without membership, and eligible viewers. Only the eligible viewer should receive a session and play the lesson. Remove membership and verify subsequent requests follow your access policy.'
				},
				{
					type: 'prose',
					html: `<a href="${upstreamSource}docs/INTEGRATION.md">View the SDK integration example on GitHub ↗</a>`
				}
			])
		]
	},
	{
		slug: 'react-player',
		path: '/examples/react-player/',
		title: 'Player in React',
		part: 'Frontend',
		description:
			'Mount SlimFlux in a React client component and release playback resources when the asset changes or the view closes.',
		sections: [
			makeSection('Connect the session route', [
				{
					type: 'prose',
					html: 'This example assumes your same-origin gateway is running and that your player component receives an asset ID issued by your backend. Use <a href="/docs/play-in-browser/">Play video in the browser</a> to install the player and create <code>player.js</code>.'
				}
			]),
			makeSection('Add a player component', [
				{
					type: 'prose',
					html: 'Save as <code>LessonPlayer.jsx</code>. A new asset ID remounts the video and resets its error state. Cleanup aborts in-flight session work and destroys the player if setup already resolved.'
				},
				{ type: 'code', label: 'LessonPlayer.jsx', code: reactSnippet }
			]),
			makeSection('Use it in a lesson view', [
				{ type: 'code', label: 'React usage', code: '<LessonPlayer assetId={lesson.videoAssetId} />' },
				{
					type: 'prose',
					html: `Provide captions for the lesson media as appropriate. In Next.js, import the component from your lesson page and keep FFmpeg processing in a Node.js route or worker. See <a href="${upstreamSource}docs/INTEGRATION.md#nextjs-and-react">upstream React and Next.js integration</a>.`
				}
			])
		]
	}
];

export const allSitePaths: string[] = [
	'/',
	'/architecture/',
	'/benchmarks/',
	'/roles/',
	'/releases/',
	...history.map(item => `/releases/${item.version}/`),
	'/reference/',
	docsHome.path,
	...documentation.map((g) => g.path),
	examplesHome.path,
	...examples.map((e) => e.path)
];

