<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { menuDrag } from '#lib/waterfall.ts';
	let sections = $state.raw<HTMLElement[]>([]);
	const chapters = $derived(sections.map(node => ({ id: node.id, label: node.dataset.chapter! })));
	let active = $state('');
	let expanded = $state(false);
	let progress = $state(0);
	let list = $state<HTMLDivElement>();
	let pathname = '';

	// Keep one outline mounted while SvelteKit replaces the page content.
	afterNavigate(({ to }) => {
		const next = to?.url.pathname ?? location.pathname;
		if (pathname !== next) {
			pathname = next;
			expanded = false;
			if (list?.parentElement) list.parentElement.scrollTo({ top: 0, behavior: 'instant' });
		}
		const main = document.querySelector('main#main');
		sections = Array.from(main?.querySelectorAll<HTMLElement>('[data-chapter]') ?? []);
	});

	// The rail tracks the selected row. Document progress belongs to the percentage only.
	$effect(() => {
		const links = list;
		const index = chapters.findIndex(chapter => chapter.id === active);
		if (!links || index < 0) return;
		const row = links.querySelectorAll('a')[index];
		if (!row) return;
		const viewport = links.parentElement!;
		const align = () => {
			if (!row.offsetHeight) return;
			const middle = row.offsetTop + row.offsetHeight / 2;
			links.style.setProperty('--position', middle + 'px');
			const margin = Math.min(32, viewport.clientHeight / 8);
			if (row.offsetTop < viewport.scrollTop + margin ||
				row.offsetTop + row.offsetHeight > viewport.scrollTop + viewport.clientHeight - margin) {
				viewport.scrollTo({ top: middle - viewport.clientHeight / 2,
					behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
			}
		};
		const observer = new ResizeObserver(align);
		observer.observe(links);
		observer.observe(viewport);
		align();
		return () => observer.disconnect();
	});

	$effect(() => {
		const nodes = sections;
		if (!nodes.length) return;
		function update() {
			const max = document.documentElement.scrollHeight - innerHeight;
			progress = Math.max(0, Math.min(1, scrollY / Math.max(1, max)));
			const line = Math.min(110 + innerHeight * .15, 270);
			const current = nodes.filter(node => node.getBoundingClientRect().top <= line).at(-1);
			const atEnd = max > 0 && scrollY >= max - 1;
			const anchor = nodes.find(node => '#' + node.id === location.hash);
			const clipped = atEnd && anchor && anchor.getBoundingClientRect().top >= 90;
			active = (clipped ? anchor : atEnd ? nodes.at(-1) : current ?? nodes[0])?.id ?? '';
		}
		const size = new ResizeObserver(update);
		size.observe(document.body);
		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		window.addEventListener('hashchange', update);
		window.addEventListener('popstate', update);
		return () => {
			size.disconnect();
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
			window.removeEventListener('hashchange', update);
			window.removeEventListener('popstate', update);
		};
	});
</script>

{#if chapters.length}
	<nav class={["chapter-nav", { expanded }]} aria-label="On this page">
		<button type="button" {@attach menuDrag} aria-expanded={expanded} aria-controls="chapter-links" onclick={() => expanded = !expanded}>
			{expanded ? 'Close' : 'On this page'} <span class="mono">{Math.round(progress * 100)}%</span>
		</button>
		<div class="chapter-window">
			<div id="chapter-links" bind:this={list}>
				<strong>On this page</strong>
				{#each chapters as {id, label}, index (id)}
					<a style:--row={index} href={'#' + id} aria-current={active === id ? 'location' : undefined} onclick={() => expanded = false}>{label}</a>
				{/each}
			</div>
		</div>
	</nav>
{/if}
