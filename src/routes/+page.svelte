<script lang="ts">
	import { trackEvent } from '#lib/analytics.svelte.ts';
	import InstallTabs from '#lib/components/InstallTabs.svelte';
	import Faq from '#lib/components/Faq.svelte';
	import BenchmarkSummary from '#lib/components/BenchmarkSummary.svelte';
	import StageExplorer from '#lib/components/StageExplorer.svelte';
	import PageHead from '#lib/components/PageHead.svelte';
	import { release, featured, evaluatedVersion } from '#lib/technical.ts';
	import { guides, examples, homeMeta, upstream } from '#lib/content.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	$effect(() => {
		const observer = new IntersectionObserver(entries => {
			for (const entry of entries) {
				entry.target.classList.toggle('arrived', entry.isIntersecting);
			}
		});
		observer.observe(document.querySelector('.release-rail')!);
		return () => observer.disconnect();
	});
</script>

<PageHead {...homeMeta} siteOrigin={data.siteOrigin} gtmId={data.gtmId} />

<main id="main" class="home-page">
	<section id="overview" data-chapter="Overview" class="wrap home-hero" aria-labelledby="headline">
		{#each ['left', 'right'] as side (side)}
			<svg class={'stream ' + side} viewBox="0 0 360 340" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">
				{#each Array(26) as _, i (i)}
					<path d={`M-8 ${52 + i * 8} C130 ${-48 + i * 18} 155 ${420 - i * 10} 365 164`} />
				{/each}
				<path class="packet" d="M-8 116 C130 96 155 340 365 164" />
			</svg>
		{/each}
		<div class="home-intro">
			<a class="hero-badge mono" href="#release">SlimFlux v{release.version} <span aria-hidden="true">↓</span></a>
			<h1 id="headline">Private video.<br /><span>Your infrastructure.</span></h1>
			<p class="lede">SlimFlux is an open-source TypeScript SDK for adaptive HLS encoding, viewer authorization and browser playback.</p>
			<div class="actions">
				<a class="button primary" href="/docs/quickstart/" onclick={() => trackEvent('get_started')}>Run the demo <span aria-hidden="true">→</span></a>
				<a class="button secondary" href={upstream}>GitHub <span aria-hidden="true">↗</span></a>
			</div>
		</div>
	</section>
	<div class="wrap install-row">
		<section class="home-install" id="quickstart" aria-labelledby="install-heading">
			<div class="home-install-heading">
				<h2 id="install-heading">Install SlimFlux</h2>
				<span class="mono">npm</span>
			</div>
			<InstallTabs />
			<p class="install-requirements">Node.js 22+ for server processing. <a href="#release">v{release.version} · {release.channel}</a>.</p>
		</section>
	</div>

	<section class="wrap section home-workflow private-explainer" id="private-video" data-chapter="Private HLS" aria-labelledby="private-heading">
		<div>
			<p class="kicker">Private HLS</p>
			<h2 id="private-heading">Who can watch a lesson?</h2>
		</div>
		<div>
			<p>Imagine a course available only to enrolled students. You upload a lesson once. SlimFlux encodes it at several quality levels and saves short video segments and playlists in your private storage.</p>
			<p>When a student presses play, your app checks their enrollment and issues a short-lived session. The SlimFlux gateway checks that session on requests for both playlists and segments.</p>
			<p>The browser uses the playlist to switch quality as the connection changes. When the session needs renewing, your app can check enrollment again.</p>
			<a href="/docs/authorize-viewers/">See how to authorize a viewer →</a>
		</div>
	</section>

	<section class="wrap section home-workflow" id="pipeline" data-chapter="Integration" aria-labelledby="pipeline-heading">
		<header class="home-section-heading">
			<div><p class="kicker">Integration</p><h2 id="pipeline-heading">Follow one asset from source to screen.</h2></div>
			<a href="/architecture/">View architecture <span aria-hidden="true">→</span></a>
		</header>
		<ol class="workflow-grid">
			{#each guides as guide (guide.path)}
				<li>
					<a class="workflow-link" href={guide.path}>
						<span class="workflow-stage mono">{guide.part}</span>
						<h3>{guide.title} <span aria-hidden="true">↗</span></h3>
						<p>{guide.description}</p>
						<code>{guide.package}</code>
					</a>
				</li>
			{/each}
		</ol>
		<StageExplorer />
		<p class="ownership-note"><strong>Your application owns storage and access policy.</strong> SlimFlux provides the encoder, authorization gateway, and browser player. <a href="/docs/api/">Explore the API and hooks</a> or <a href="/roles/">see responsibilities by role →</a></p>
	</section>

	<section class="wrap section home-workflow" id="benchmarks" data-chapter="Benchmarks" aria-labelledby="results-title">
		<header class="home-section-heading">
			<div><p class="kicker">Alpha.2 · Local tests</p><h2 id="results-title">Encoding and playback results</h2></div>
			<a href="/benchmarks/">Explore benchmarks →</a>
		</header>
		<BenchmarkSummary />
	</section>

	<section class="wrap section home-workflow" id="examples" data-chapter="Examples" aria-labelledby="examples-heading">
		<header class="home-section-heading">
			<div><p class="kicker">Examples</p><h2 id="examples-heading">Put the SDK into an application.</h2></div>
			<a href="/examples/">Browse examples <span aria-hidden="true">→</span></a>
		</header>
		<ul class="home-example-list">
			{#each examples as example (example.path)}
				<li><a href={example.path}><strong>{example.title}</strong><span>{example.description}</span><span aria-hidden="true">↗</span></a></li>
			{/each}
		</ul>
	</section>

	<section class="wrap section home-workflow" id="production" data-chapter="Production" aria-labelledby="production-title">
		<header class="home-section-heading">
			<div><p class="kicker">Production readiness</p><h2 id="production-title">Before your first deployment</h2></div>
			<a href="/docs/checklist/">Review the checklist →</a>
		</header>
		<p>Confirm access rules, test recovery on your own storage and measure playback on target devices. Use <a href="/docs/api/">SDK hooks</a> to monitor the encoder, gateway and player.</p>
	</section>

	<section class="wrap section release-section home-workflow" id="release" data-chapter="Release" aria-labelledby="release-heading">
		<header class="home-section-heading">
			<div><p class="kicker">Published {release.channel}</p><h2 id="release-heading">SlimFlux {release.version}</h2></div>
			<a href="/releases/">Read release notes <span aria-hidden="true">→</span></a>
		</header>
		<ul class="release-rail">
			{#each featured as [name, detail], i (i)}
				<li><strong>{name}</strong><p>{detail}</p></li>
			{/each}
		</ul>
		{#if release.version === evaluatedVersion}
		<p class="ownership-note">In four local bandwidth tests, the player switched to lower quality within eight seconds with no rebuffering. <a href="/releases/#measurements">Compare playback timings →</a></p>
		{/if}
		<a href="/releases/#install">Install v{release.version} →</a>
	</section>

	<section class="wrap section home-workflow" id="faq" data-chapter="FAQ" aria-labelledby="faq-title">
		<header class="home-section-heading">
			<h2 id="faq-title">Frequently asked questions</h2>
			<a href="/docs/faq/">All questions →</a>
		</header>
		<Faq compact />
	</section>
</main>

