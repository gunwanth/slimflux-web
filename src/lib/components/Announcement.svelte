<script lang="ts">
	import { onMount } from 'svelte';
	import { release } from '#lib/technical.ts';

	const key = 'slimflux-dismissed-release';
	let visible = $state(false);
	onMount(() => {
		const age = Date.now() - Date.parse(release.published);
		const remaining = 7 * 86400000 - age;
		if (age < 0 || remaining <= 0) return;
		try { if (localStorage.getItem(key) === release.version) return; } catch {}
		visible = true;
		const timer = setTimeout(() => visible = false, remaining);
		return () => clearTimeout(timer);
	});

	function dismiss() {
		visible = false;
		try { localStorage.setItem(key, release.version); } catch {}
	}
</script>

{#if visible}
	<aside aria-label="New release">
		<a href="/releases/"><strong>New {release.channel === 'stable' ? 'release' : 'prerelease'}</strong>
			SlimFlux v{release.version} <span>Explore changes →</span>
		</a>
		<button type="button" aria-label="Dismiss release announcement" onclick={dismiss}>×</button>
	</aside>
{/if}

<style>
	aside { position: relative; background: var(--signal-soft); text-align: center; padding: 11px 44px; font-size: 14px; }
	a { color: var(--ink); text-decoration: none; }
	strong, span { color: var(--signal); margin-inline: 6px; }
	span { white-space: nowrap; text-decoration: underline; text-underline-offset: 3px; }
	button { position: absolute; right: 0; top: 50%; transform: translateY(-50%); height: 44px; width: 44px; background: transparent; color: var(--ink); border: none; font-size: 21px; }
	@media (prefers-reduced-motion: no-preference) {
		aside { animation: enter .45s var(--ease-out-quart); }
	}
	@keyframes enter { from { opacity: 0; transform: translateY(-12px); } }
</style>
