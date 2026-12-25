<script lang="ts">
	import { documentation, examples, navLinks } from '#lib/content.ts';
	import { history } from '#lib/technical.ts';
	import { questions } from '#lib/handbook.ts';
	let dialog: HTMLDialogElement;
	let input: HTMLInputElement;
	let query = $state('');
	const pages = [
		...documentation.concat(examples).map(entry => ({
			label: entry.title, href: entry.path,
			keywords: [entry.description, entry.package, JSON.stringify(entry.sections), entry.slug === 'faq' ? questions.flat().join(' ') : ''].join(' ')
		})),
		...navLinks.map(({label,href}) => ({ label, href, keywords: label === 'Benchmarks' ? 'performance memory latency bitrate compression SSIM cache' : '' })),
		{ label: 'Integration roles', href: '/roles/', keywords: 'responsibilities' },
		{ label: 'Technical reference', href: '/reference/', keywords: 'sources adoption' },
		...history.map(item => ({ label: 'Release ' + item.version, href: '/releases/' + item.version + '/', keywords: item.title + ' ' + item.sections.map(s => s.title).join(' ') }))
	];
	const results = $derived.by(() => {
		const words = query.toLowerCase().trim().split(/\s+/);
		return pages.filter(item => words.every(word => (item.label + ' ' + item.keywords).toLowerCase().includes(word)))
			.sort((a,b) => Number(b.label.toLowerCase().includes(words[0])) - Number(a.label.toLowerCase().includes(words[0])));
	});
	function open() {
		query = '';
		dialog.showModal();
		input.focus();
	}
	function shortcut(e: KeyboardEvent) {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			if (dialog.open) dialog.close();
			else open();
		}
	}
</script>

<svelte:window onkeydown={shortcut} />
<button class="open-search" type="button" aria-label="Search SlimFlux" aria-keyshortcuts="Control+k Meta+k" title="Search (Ctrl or ⌘ K)" onclick={open}>
	<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
	<kbd>Ctrl K</kbd>
</button>
<dialog bind:this={dialog} aria-label="Search SlimFlux">
	<div>
		<input bind:this={input} type="search" aria-label="Search pages" placeholder="Search guides, APIs and releases" bind:value={query}
			onkeydown={e => { if (e.key === 'Enter') dialog.querySelector('a')?.click(); }} />
		<button type="button" onclick={() => dialog.close()} aria-label="Close search">×</button>
	</div>
	<p role="status">{results.length ? results.length + ' pages' : 'No matching pages. Try “hooks” or “queue”.'}</p>
	{#each results as item (item.href)}
		<a href={item.href} onclick={() => dialog.close()}>{item.label}<small>{item.href}</small></a>
	{/each}
</dialog>
<style>
	button { background: transparent; border: none; color: var(--ink); min-height: 40px; padding: 0 8px; font-size: 22px; }
	.open-search, div { display: flex; align-items: center; gap: 8px; }
	kbd { color: var(--muted); font: 12px var(--font-mono); }
	dialog { position: fixed; inset: 0; width: min(540px, 94vw); margin: 12vh auto auto; max-height: 72dvh; padding: 16px; background: var(--paper); color: var(--ink); border: 1px solid var(--rule); border-radius: 16px; box-shadow: 0 16px 60px #0003; }
	dialog::backdrop { backdrop-filter: blur(6px); background: #0005; }
	div { position: sticky; top: -16px; background: var(--paper); padding-block: 10px; border-bottom: 1px solid var(--rule); }
	input { flex: 1; min-width: 0; padding: 10px; font: inherit; border: none; background: var(--paper-alt); color: var(--ink); }
	a { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px; padding: 12px 10px; border-radius: 6px; color: var(--ink); text-decoration: none; }
	a:hover, a:focus { background: var(--signal-soft); }
	small, p { color: var(--muted); font: 12px var(--font-mono); }
	@media (max-width: 1150px) { kbd { display: none; } }
</style>
