<script lang="ts">
	import { history, release } from '#lib/technical.ts';
	import ReleaseGuide from './ReleaseGuide.svelte';
	import { waterfall } from '#lib/waterfall.ts';
	let { item }: { item: typeof release } = $props();
</script>

<div class="versions">
	<span class="mono">{item.published.slice(0, 10)} · {item.channel}</span>
	<details class="waterfall" {@attach waterfall}>
		<summary>v{item.version} · Version history<span class="pull" aria-hidden="true"></span></summary>
		<div class="drop-body">
		{#each history as entry (entry.version)}
			<a href={'/releases/' + entry.version + '/'} aria-current={entry.version === item.version ? 'page' : undefined}>
				v{entry.version} · {entry.channel} · {entry.published.slice(0, 10)}
			</a>
		{/each}
		</div>
	</details>
</div>
<h2>{item.title}</h2>
<p><a href={item.url}>GitHub release ↗</a> · <a href="#install">Installation ↓</a></p>
{#each item.sections as section (section.id)}
	<section id={section.id} data-chapter={section.title} class={['notes', { warning: /breaking|security|migration/i.test(section.title) }]}>
		<h3>{section.title}</h3>
		{@html section.html}
	</section>
{/each}
<ReleaseGuide version={item.version} />

<style>
	.versions { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin: 24px 0; font-size: 14px; }
	details { padding: 2px 8px 2px 14px; border: 1px solid var(--rule); border-radius: 10px; background: var(--paper-alt); }
	summary { cursor: pointer; }
	details a { display: block; padding: 10px 0; }
	.notes { max-width: 850px; margin: 32px 0; overflow-wrap: anywhere; overflow-x: auto; }
	.warning { padding: 18px; border-left: 3px solid var(--signal); background: var(--signal-soft); }
	.notes :global(pre) { background: var(--paper-alt); color: var(--ink); border: 1px solid var(--rule); border-radius: 10px; }
	.notes :global(td), .notes :global(th) { padding: 8px; border-bottom: 1px solid var(--rule); }
</style>
