<script lang="ts">
	import Benchmarks from '#lib/components/Benchmarks.svelte';
	import PageHead from '#lib/components/PageHead.svelte';
	import StageExplorer from '#lib/components/StageExplorer.svelte';
	import ReleaseNotes from '#lib/components/ReleaseNotes.svelte';
	import { upstreamSource } from '#lib/content.ts';
	import { release, roles, sourceGroups, stages } from '#lib/technical.ts';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<PageHead path={`/${data.topic}/`} title={`${data.title} | SlimFlux`} description={data.description}
	siteOrigin={data.siteOrigin} gtmId={data.gtmId} />

<main id="main" class="wrap technical-page">
	<header class="technical-header" id="overview" data-chapter="Overview">
		<p class="kicker"><a href="/docs/">Documentation</a> / {data.title}</p>
		<h1>{data.title}</h1>
		<p class="lede">{data.description}</p>
	</header>

	{#if data.topic === 'benchmarks'}
		<Benchmarks />
	{:else if data.topic === 'architecture'}
		{#each release.sections.filter(s => /architecture|infrastructure|storage/i.test(s.title)) as note (note.id)}
			<p><a href={'/releases/#' + note.id}>v{release.version} · {note.title} →</a></p>
		{/each}
		<StageExplorer />
		<section class="technical-section" id="flow" data-chapter="Data flow">
			<h2>Data flow</h2>
			<ol class="technical-list">
				{#each stages as stage (stage.name)}
					<li><h3>{stage.name}</h3><div><strong>{stage.owner}</strong><p>{stage.detail}</p></div></li>
				{/each}
			</ol>
		</section>
		<section class="technical-section" id="deployment" data-chapter="Deployment">
			<h2>Deployment boundaries</h2>
			<div class="detail-grid">
				<article><h3>Direct or queued</h3><p>Keep the Node.js encoder on a host with FFmpeg and writable staging space. A queue worker can run outside the request lifecycle. Redis stores queue state in the worker deployment.</p></article>
				<article><h3>Private origin</h3><p>Store HLS objects under the asset ID. Keep the output outside the public web root and direct browser requests through the authorized gateway.</p></article>
				<article><h3>Browser session</h3><p>The browser posts to the session route and receives a manifest and expiry. Same-origin HTTPS keeps playback and session renewal together.</p></article>
			</div>
			<p><a href="/reference/#operations">Read storage, worker and recovery notes →</a></p>
		</section>
	{:else if data.topic === 'roles'}
		<ul class="technical-list">
			{#each roles as role (role.name)}
				<li id={role.name.toLowerCase().replaceAll(" ", "-")} data-chapter={role.name}><h2>{role.name}</h2><div><code>{role.pkg}</code><p>{role.detail}</p><a href={role.href}>Read the guide →</a></div></li>
			{/each}
		</ul>
	{:else if data.topic === 'releases'}
		<ReleaseNotes item={release} />
	{:else}
		{#each sourceGroups as group (group.id)}
			<section class="technical-section" id={group.id} data-chapter={group.title}>
				<h2>{group.title}</h2>
				<ul class="reference-links">
					{#each group.files as [label, file] (file)}
						<li><a href={file === 'docs/ADOPTION.md' ? 'https://github.com/gunwanth/SlimFlux/blob/main/docs/ADOPTION.md' : upstreamSource + file}>{label} ↗</a><code>{file}</code></li>
					{/each}
				</ul>
			</section>
		{/each}
	{/if}
</main>
