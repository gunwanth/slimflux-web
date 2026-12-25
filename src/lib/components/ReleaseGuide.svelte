<script lang="ts">
	import CodeBlock from './CodeBlock.svelte';
	import { encodeSnippet, playerSnippet, upstream } from '#lib/content.ts';
	import { evaluatedVersion, installCommands } from '#lib/technical.ts';

	let { version }: { version: string } = $props();
	const commands = $derived(installCommands(version));
	import PlaybackResults from './PlaybackResults.svelte';
</script>

<section id="install" data-chapter="Installation">
	<h2>Install v{version}</h2>
	{#if version !== evaluatedVersion}
		<p>Run the backend command in your server project and the browser command in your frontend project. Check the tagged guides for version-specific dependencies.</p>
		<CodeBlock label="Backend · npm" code={commands.server} />
		<CodeBlock label="Browser · npm" code={commands.browser} />
		<p><a href={`${upstream}/tree/v${version}`}>SDK documentation ↗</a> · <a href={`${upstream}/tree/v${version}/examples`}>Examples ↗</a></p>
	{:else}
	<h3>1. Prepare the server</h3>
	<p>Run this in your backend project with Node.js 22 or newer. Include optional dependencies for FFmpeg and FFprobe. If you use the Azure or queue adapters, install their provider peers too.</p>
	<CodeBlock label="Backend · npm" code={`npm install --include=optional @slimflux/video-server@${version} @slimflux/video-auth@${version}`} />
	<h3>2. Encode a test clip</h3>
	<p>Save this as <code>encode.mjs</code> outside your public directory. The doctor check runs before encoding. Keep the printed asset ID for the session route and inspect the output levels to see which resolutions were created.</p>
	<CodeBlock label="encode.mjs" code={encodeSnippet} />
	<CodeBlock label="Run with your own MP4" code="node encode.mjs ./lesson.mp4" />
	<h3>3. Connect your access rules</h3>
	<p>Point the <a href="/docs/authorize-viewers/">authorization gateway</a> at <code>./private-media</code> using the direct layout. Implement the session route in that guide before mounting the player. Check that an enrolled viewer gets a manifest and that a viewer without access cannot fetch the segments.</p>
	<h3>4. Mount the browser player</h3>
	<p>Install these packages in the frontend project. The refresh callback asks your server for a new playback session using the student’s existing login.</p>
	<CodeBlock label="Browser · npm" code={`npm install @slimflux/video-playback@${version} hls.js@^1.7.5`} />
	<CodeBlock label="player.js" code={playerSnippet} />
	<p>Pass the video element, saved asset ID and an abort signal to <code>startPlayer</code>. Follow the <a href="/docs/play-in-browser/">browser guide</a> to handle errors and clean up when the viewer leaves.</p>
	{/if}
</section>

{#if version === evaluatedVersion}
<PlaybackResults />
{/if}

<style>
	section { max-width: 850px; margin-block: 48px; border-top: 1px solid var(--rule); padding-top: 34px; overflow-wrap: anywhere; }
	h3 { margin-top: 30px; }
	p { margin-block: 14px; }
</style>
