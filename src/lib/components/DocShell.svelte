<script lang="ts">
	import {
		docsHome,
		examplesHome,
		type DocEntry,
		type PageMeta
	} from '#lib/content.ts';
	import { release, releasePeers, history } from '#lib/technical.ts';
	import Faq from './Faq.svelte';
	import Readiness from './Readiness.svelte';
	import { waterfall } from '#lib/waterfall.ts';
	import CodeBlock from './CodeBlock.svelte';

	interface Props {
		sectionType: 'docs' | 'examples';
		indexMeta: PageMeta;
		entries: DocEntry[];
		entry?: DocEntry;
	}

	let { sectionType, indexMeta, entries, entry }: Props = $props();

	const isIndex = $derived(!entry);
	const isDocs = $derived(sectionType === 'docs');
	const label = $derived(isDocs ? 'Documentation' : 'Examples');
	const currentPath = $derived(entry ? entry.path : indexMeta.path);
	const sections = $derived(entry?.sections ?? []);

	const activePosition = $derived(entry ? entries.findIndex((e) => e.slug === entry.slug) : -1);
	const nextEntry = $derived(
		activePosition >= 0 && activePosition + 1 < entries.length
			? entries[activePosition + 1]
			: isDocs
				? examplesHome
				: docsHome
	);

	const relevantNotes = $derived(
		release.sections.filter((s) =>
			(isDocs ? /api|migration|breaking|documentation/i : /examples?|snippets?/i).test(s.title)
		)
	);
</script>

<main id="main" class="wrap docs-layout docs-index">
	<nav class="doc-sidebar" aria-label={`${label} pages`}>
		<p class="rail-label">{label}</p>
		<a href={indexMeta.path} aria-current={currentPath === indexMeta.path ? 'page' : undefined}>
			Overview
		</a>
		{#each entries as item (item.path)}
			<a href={item.path} aria-current={currentPath === item.path ? 'page' : undefined}>
				{item.title}
			</a>
		{/each}
		<hr />
		{#if isDocs}
			<a href="/architecture/">Architecture</a>
			<a href="/roles/">Integration roles</a>
			<a href="/reference/">Technical reference</a>
		{/if}
		<a href={isDocs ? examplesHome.path : docsHome.path}>
			{isDocs ? 'Browse examples ↗' : 'Read the guides ↗'}
		</a>
	</nav>

	<article class="doc-article">
		<header class="doc-heading" id="overview" data-chapter="Overview">
			<p class="kicker">
				{#if isIndex}
					{label}
				{:else}
					<a href={indexMeta.path}>{label}</a> <span aria-hidden="true">/</span> {entry?.part}
				{/if}
			</p>
			<h1>{entry ? entry.title : indexMeta.title}</h1>
			<details class="doc-versions waterfall" {@attach waterfall}>
				<summary>Guide version · v{release.version}<span class="pull" aria-hidden="true"></span></summary>
				<div class="drop-body">
				{#each history as item (item.version)}
					<a href={'https://github.com/gunwanth/SlimFlux/tree/v' + item.version + (isDocs ? '/docs' : '/examples')}>v{item.version} · {item.channel} · SDK source ↗</a>
				{/each}
				</div>
			</details>
			<p class="doc-summary">{entry ? entry.description : indexMeta.description}</p>
			{#if entry?.package}
				<p class="doc-package mono">{entry.package}</p>
			{/if}
			{#if relevantNotes.length > 0}
				{#each relevantNotes as note (note.id)}
					<p><a href={'/releases/#' + note.id}>v{release.version} · {note.title} →</a></p>
				{/each}
			{:else}
				<p><a href="/releases/">v{release.version} · Release notes →</a></p>
			{/if}
		</header>

		{#if isIndex}
			{#if isDocs}
				<aside class="doc-note">
					<strong>Before you start</strong>
					<p>
						Use Node.js 22+ on the backend. Bring your own storage, login and access policy.
						<a href="/releases/">Latest release · v{release.version}</a>.
					</p>
				</aside>
			{:else}
				<aside class="doc-note">
					<strong>Start with a working gateway</strong>
					<p>
						Use the <a href="/docs/">three integration guides</a> for encoding, access policy and
						browser setup.
					</p>
				</aside>
			{/if}

			<ol class="guide-directory">
				{#each entries as pageItem (pageItem.path)}
					<li id={pageItem.slug} data-chapter={pageItem.title}>
						<span class="directory-part mono">{pageItem.part}</span>
						<div>
							<h2><a href={pageItem.path}>{pageItem.title}</a></h2>
							<p>{pageItem.description}</p>
						</div>
						<span class="directory-arrow" aria-hidden="true">↗</span>
					</li>
				{/each}
			</ol>
		{:else if entry}
			{#each sections as section (section.id)}
				<section class="doc-section" id={section.id} data-chapter={section.title}>
					<h2>{section.title}</h2>
					{#each section.blocks as block, idx (`${section.id}-${idx}`)}
						{#if block.type === 'checklist'}
							<Readiness />
						{:else if block.type === 'faq'}
							<Faq />
						{:else if block.type === 'compatibility'}
							<table class="compatibility">
								<thead><tr><th>SDK release</th><th>BullMQ</th><th>Redis client</th></tr></thead>
								<tbody>
									<tr><td>npm v{release.version}</td><td>{releasePeers.bullmq}</td><td>Via BullMQ peer</td></tr>
									{#if release.version !== '0.1.0-alpha.2'}
										<tr><td>npm v0.1.0-alpha.2</td><td>^5.81.6</td><td>Via BullMQ 5</td></tr>
									{/if}
								</tbody>
							</table>
						{:else if block.type === 'prose'}
							<p>{@html block.html}</p>
						{:else if block.type === 'list'}
							<ul>
								{#each block.items as item}
									<li>{@html item}</li>
								{/each}
							</ul>
						{:else if block.type === 'contracts'}
							<dl class="contracts">
								{#each block.items as contract}
									<dt>{@html contract.term}</dt>
									<dd>{@html contract.descriptionHtml}</dd>
								{/each}
							</dl>
						{:else if block.type === 'lessonFlow'}
							<ol class="lesson-flow">
								{#each block.items as step}
									<li>
										<a href={step.href}>{step.label}</a>
										<p>{step.description}</p>
									</li>
								{/each}
							</ol>
						{:else if block.type === 'code'}
							<CodeBlock label={block.label} code={block.code} />
						{/if}
					{/each}
				</section>
			{/each}

			<nav class="doc-next" aria-label="Continue">
				<a href={nextEntry.path}>
					<span>Continue</span>{nextEntry.title} →
				</a>
			</nav>
		{/if}
	</article>

</main>
