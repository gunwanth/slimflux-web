import type { ContentBlock, DocEntry, DocSection } from './content.ts';
import { installCommands, previousRelease, release, releasePeers } from './technical.ts';

const source = 'https://github.com/gunwanth/SlimFlux/blob/v' + release.version + '/';
const current = installCommands(release.version);
export const questions = [
	['Does SlimFlux host my videos?', 'You run the encoder, store the media and serve authorized requests. SlimFlux supplies the SDK for those steps. The local demo uses temporary storage on your machine.'],
	['Do I need Redis or a cloud account?', 'A direct encode and local playback work without either. Redis is needed for the optional BullMQ queue. A cloud adapter requires your own provider account.'],
	['Does SlimFlux include an inference API?', `The published v${release.version} SDK handles video processing, authorization and playback. Connect a separate inference service after encoding if you need model predictions. No hosted worker uptime is included.`],
	['What happens when access expires?', 'The browser calls your refresh function to renew the session. Your server checks eligibility again. If renewal fails, the player can report an error. Already buffered frames may still play.'],
	['What is SlimFlux?', 'SlimFlux is an MIT-licensed TypeScript SDK for private video. Its three npm packages prepare adaptive HTTP Live Streaming (HLS) video, authorize viewers and play protected streams in a browser. You operate the infrastructure.'],
	['Which SlimFlux packages do I install?', 'Install @slimflux/video-server and @slimflux/video-auth on the backend. Use @slimflux/video-playback with hls.js in your browser project. Keep the three SlimFlux packages on the same release.'],
	['Which hooks can my application monitor?', 'Use onProgress for encoding, onAudit for session decisions, and onBuffer, onMetrics and onQuality for the browser. Your application decides which events to store.'],
	['Does encrypted HLS provide DRM?', 'AES-128 protects encrypted segments and requires authorized key delivery. A licensed DRM system has a separate license and client enforcement model.'],
	['Will every video use less storage?', 'Output size depends on the source, encoder and number of renditions. Measure the entire output against your input before projecting storage costs.'],
	['Can I rely on the 100 GiB limit?', 'It is a configurable policy ceiling. Test full-size uploads, physical recovery and available staging space before accepting files at that size.']
];
const page = (slug: string, title: string, part: string, description: string, ...sections: DocSection[]): DocEntry =>
	({ slug, path: '/docs/' + slug + '/', title, part, description, sections });
const section = (id: string, title: string, ...blocks: ContentBlock[]): DocSection => ({ id, title, blocks });
const prose = (html: string): ContentBlock => ({ type: 'prose', html });
const code = (label: string, text: string): ContentBlock => ({ type: 'code', label, code: text });
const terms = (...pairs: [string, string][]): ContentBlock => ({
	type: 'contracts', items: pairs.map(([term, descriptionHtml]) => ({ term, descriptionHtml }))
});

export const quickstart = page('quickstart', 'Run the local demo', 'Start',
	'Generate a clip, encode encrypted HLS and play it through a local gateway. No cloud account or Redis required.',
	section('run', 'Build and run', prose('Use Git, npm and Node.js 22+ on a supported host. Run these commands in an empty working directory. The optional packages include the media tools.'),
		code('Terminal', `git clone --depth 1 --branch v${release.version} https://github.com/gunwanth/SlimFlux.git
cd SlimFlux
npm ci --ignore-scripts --include=optional
npm run build
npm run demo`)),
	section('verify', 'Verify playback',
		prose('Open the complete 127.0.0.1 link printed in the terminal. It contains a temporary credential. Keep it private and leave the process running. Press play, seek forward and check that playback resumes.'),
		prose('In the browser network panel, look for a successful session request, the master playlist and media fragments. The demo removes the credential from the address bar. To reopen it, use the original terminal link.'),
		prose('Stop with Ctrl+C to clean up. To try a clip you own, run the following command from the same checkout.'),
		code('Use a local file', 'npm run demo -- "./lesson.mp4"')),
	section('next', 'Connect your app', prose(`The <a href="${source}examples/local.mjs">demo server</a> is for loopback testing. Replace its temporary link with your application login and an entitlement check. Start with <a href="/docs/prepare-private-hls/">private HLS</a> or see <a href="/docs/troubleshooting/">common errors</a>.`))
);

export const referenceGuides = [
	page('api', 'API and hooks', 'Reference', 'Follow the calls across the encoder, authorization gateway and browser. Each callback runs in the process that registered it.',
		section('server', 'Encoding and storage',
			terms(['doctor() / probe(input)', 'Check the media tools or read metadata such as dimensions, duration and audio tracks. Both return promises.'],
				['processVideo(job)', 'Supply a local input path and storage. The promise resolves with assetId, manifest, levels, metadata (meta) and compression statistics.'],
				['processUpload(job)', 'Pass an async byte stream as body instead of input. Use appendUpload and uploadStatus for resumable transfers.'],
				['onPlan / onProgress', 'onPlan receives the rendition count. onProgress receives stage, percent and optionally estimatedSeconds. Stages are probe, encode, publish and complete.'],
				['storage.put', 'Write one object from a local file. A transactional adapter can also expose begin, commit and cleanup. Keep encryption.save separate from public media.']),
			code('Observe a local encode · encode.mjs', `import { local, processVideo } from '@slimflux/video-server';

const result = await processVideo({
  input: './lesson.mp4',
  storage: local('./private-media'),
  onPlan: count => console.log('Renditions', count),
  onProgress: ({ stage, percent }) => console.log(stage, percent)
});
console.log(result.compression.savedPercent);`)),
		section('auth', 'Session decisions',
			terms(['sessions(secret, options)', 'Returns issue, verify and keyResponse. Supply a server-side byte array as the secret. issue returns claims and a token. verify resolves to claims or null.'],
				['identify / canView', 'Resolve the signed-in subject from the request, then check access to the asset and optional session ID. Your app implements both promises.'],
				['isRevoked / onAudit', 'isRevoked resolves to a boolean. onAudit receives an issue or verify event with a decision code. Count outcomes without logging credentials.'],
				['localPlayback(root, policy)', 'Returns a Fetch request handler. Route session and media requests through it. Use the direct layout for processVideo output.']),
			prose('See <a href="/docs/authorize-viewers/">Authorize viewers</a> for the session route and cookie contract.')),
		section('browser', 'Player telemetry',
			prose('mount(video, options) resolves to a player with levels(), quality(level) and destroy(). Catch the initial promise rejection and handle later failures with onError. Supply refresh to renew the session.'),
			code('Browser · pass your session refresh function', `import { mount } from '@slimflux/video-playback';

export function observePlayer(video, refresh, signal) {
  return mount(video, {
    refresh, signal,
    onQuality: level => console.log('Level', level),
    onBuffer: ({ state, waitMs }) => console.log(state, waitMs),
    onMetrics: ({ startupMs, rebufferRatio, droppedFrames }) =>
      console.log({ startupMs, rebufferRatio, droppedFrames }),
    onError: () => console.warn('Playback interrupted')
  });
}`),
			prose('Startup time becomes available after first play. Dropped frames depend on browser support. The rebuffer ratio measures stall time relative to active playback plus stalls. These events stay local unless your application forwards them.')),
		section('inference', 'Inference and workers',
			prose('SlimFlux exposes video processing and playback callbacks. It has no built-in model inference endpoint, hosted standby worker or outbound webhook delivery service.'),
			prose('For a separate inference service, wait for processVideo to resolve, then enqueue the asset ID in your own job system. Let an authorized worker read the private source. Deduplicate by asset and model version, and record inference failures separately from playback.'),
			prose(`The optional <code>video-server/queue</code> entry point handles transcodes. createVideoQueue provides enqueue, status, load and close. createVideoWorker runs your processor with a task, progress callback and optional abort signal. You operate Redis, worker capacity and monitoring. <a href="${source}docs/API.md">Full package map ↗</a>`))),
	page('integrations', 'Integrations', 'Setup', 'Choose the runtime, storage adapter and queue dependencies that match your release.',
		section('client', 'React and Next.js', prose(`Mount the player in a client component after the video element exists. Abort session requests and destroy the player on cleanup. Keep encoding and session signing on the server. Use the <a href="/examples/react-player/">React example</a> or the <a href="${source}docs/INTEGRATION.md#nextjs-and-react">Next.js guide</a>.`)),
		section('storage', 'Node.js and storage', terms(
			['Local disk', 'Pair local(root) with localPlayback on the same private directory. Separate processes should use the same absolute path.'],
			['Azure Blob', 'Use azure(containerClient) for writes and azurePlayback for authorized reads. Keep signing credentials on the server.'],
			['S3 and R2', 'Use s3(client, bucket) or r2(account, bucket, credentials). Route private reads through an authorized origin.']),
			prose(`Check <a href="${source}packages/server/README.md">adapter peer requirements</a> and <a href="${source}docs/STORAGE.md">storage configuration</a> before deployment.`)),
		section('queue', 'Queue compatibility', { type: 'compatibility' },
			code(`Published v${release.version} · optional queue peer`, `npm install "bullmq@${releasePeers.bullmq}"`),
			prose(`Redis must be reachable by both the queue client and workers. Follow the <a href="${source}deploy/README.md">tagged worker guide</a> when using npm packages. Check <a href="https://github.com/gunwanth/SlimFlux/blob/main/packages/server/README.md">development dependencies</a> before building from main.`))),
	page('troubleshooting', 'Troubleshooting', 'Support', 'Find the first failed step before changing player or encoder settings.',
		section('encode', 'No playlist appears', prose('Run doctor() on the encoding host. Verify optional media tools, input permissions, staging space and write access. Check the final job result before looking for the master playlist.')),
		section('session', 'Session or media denied', prose('If the session fails, verify login and entitlement. If only the manifest fails, inspect cookie delivery, the asset ID and the gateway layout. A 401 or 403 needs an access decision. For 429, respect the rate limit.')),
		section('play', 'Playback stalls', prose('Check the first failing rendition, initialization file, fragment or key request. Compare onBuffer wait times and dropped frames. A quality change may appear later than the request because the browser still has buffered frames.')),
		section('queue', 'Jobs stay queued', prose('Compare queue names and Redis connections on both sides. Inspect status(assetId), load(true) and worker logs. Check <a href="/docs/integrations/#queue">BullMQ compatibility</a> before restarting workers.'))),
	page('migration', `Upgrade to v${release.version}`, 'Upgrade',
		previousRelease
			? `Move from v${previousRelease.version} to v${release.version} in a staging environment before changing your production workers.`
			: `Upgrade to v${release.version} in a staging environment before changing your production workers.`,
		section('before', 'Before upgrading', prose('Record the installed SDK and peer versions. Keep a previous lockfile and a known playable asset. Drain active writes before changing resumable upload recovery.')),
		section('upgrade', 'Update the packages', code('Backend', current.server),
			code('Browser', current.browser),
			prose('Install provider peers for the Azure or queue subpaths you import. ESM and CommonJS share process admission and disk reservations. Check job concurrency if you use both.')),
		section('verify', 'Check behavior', prose(`Handle structured code and retryable fields. Verify access after revocation and across a signing key rotation. Confirm cached initialization files still require authorization. Compare a new clip and the saved asset before rollout. Review the <a href="/releases/">v${release.version} release notes</a>.`))),
	page('checklist', 'Production checklist', 'Operate', 'Review your deployment with the people responsible for storage, authorization and playback. Progress is saved in this browser.', section('review', 'Readiness review', {type:'checklist'})),
	page('faq', 'Frequently asked questions', 'Help', 'Answers about hosting, hooks, private video and performance.', section('answers', 'Common questions', {type:'faq'}))
];
