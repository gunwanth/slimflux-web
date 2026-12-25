<script lang="ts">
	import { page } from '$app/state';
	import { trackEvent } from '#lib/analytics.svelte.ts';
	import { navLinks, type NavLink } from '#lib/content.ts';
	import { readTheme, setTheme } from '#lib/theme.ts';
	import { release } from '#lib/technical.ts';
	import SiteSearch from './SiteSearch.svelte';
	import { menuDrag } from '#lib/waterfall.ts';

	let isNarrow = $state(false);
	let menuOpen = $state(false);
	let menuButton = $state<HTMLButtonElement | undefined>(undefined);
	let theme = $state<'light' | 'dark'>('light');

	const currentPath = $derived(page.url.pathname);

	$effect(() => {
		theme = readTheme();
		const mql = window.matchMedia('(max-width: 768px)');
		const sync = () => {
			isNarrow = mql.matches;
			menuOpen = false;
		};
		sync();
		mql.addEventListener('change', sync);
		return () => mql.removeEventListener('change', sync);
	});

	function getAriaCurrent(link: NavLink): 'page' | 'true' | undefined {
		if (!link.href.startsWith('/')) return undefined;
		if (currentPath === link.href) return 'page';
		if (currentPath.startsWith(link.href)) return 'true';
		return undefined;
	}

	function handleNavClick(link: NavLink) {
		if (link.event) trackEvent(link.event);
		if (isNarrow) {
			menuOpen = false;
			menuButton?.focus();
		}
	}

	function handleHeaderKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) {
			menuOpen = false;
			menuButton?.focus();
		}
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<header class="masthead" onkeydown={handleHeaderKeydown}>
	<div class="wrap header-inner">
		<a class="wordmark" href="/" aria-current={currentPath === '/' ? 'page' : undefined}>
			<img src="/media/slimflux.svg" alt="" width="30" height="30" />SlimFlux
		</a>
		<button
			bind:this={menuButton}
			{@attach menuDrag}
			class="menu"
			type="button"
			aria-expanded={menuOpen}
			aria-controls="site-nav"
			hidden={!isNarrow}
			onclick={() => (menuOpen = !menuOpen)}
		>
			Menu
		</button>
		<nav id="site-nav" aria-label="Main navigation" hidden={isNarrow && !menuOpen}>
			{#each navLinks as link, index (link.href)}
				<a
					style:--row={index}
					href={link.href}
					class={link.badge ? 'alpha' : undefined}
					aria-current={getAriaCurrent(link)}
					data-event={link.event}
					onclick={() => handleNavClick(link)}
				>
					{link.label}{#if link.external}{' '}<span aria-hidden="true">↗</span>{/if}
				</a>
			{/each}
		</nav>
		<div class="header-tools">
			<SiteSearch />
			<a class="release-toggle mono" href={currentPath === '/' ? '#release' : '/#release'} aria-label={`Scroll to release ${release.version}`}>v{release.version} <span aria-hidden="true">↓</span></a>
			<button class="theme-switch" type="button" role="switch" aria-label="Dark theme" aria-checked={theme === 'dark'} onclick={() => {
				theme = theme === 'dark' ? 'light' : 'dark';
				setTheme(theme);
			}}>
				<span class="theme-track" aria-hidden="true">
					<span class="theme-thumb">
						{#if theme === 'dark'}
							<svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M18 11.5A8 8 0 0 1 8.5 2 8.1 8.1 0 1 0 18 11.5Z" /></svg>
						{:else}
							<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="10" r="3.25" /><path d="M10 1.5v2m0 13v2M1.5 10h2m13 0h2M4 4l1.4 1.4m9.2 9.2L16 16M16 4l-1.4 1.4m-9.2 9.2L4 16" /></svg>
						{/if}
					</span>
				</span>
			</button>
		</div>
	</div>
</header>
