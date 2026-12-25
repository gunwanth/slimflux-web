<script lang="ts">
	import { isAnalyticsAllowed, toggleAnalytics } from '#lib/analytics.svelte.ts';
	import { footerLinks } from '#lib/content.ts';

	interface Props {
		gtmId: string | null;
	}

	let { gtmId }: Props = $props();
</script>

<footer class="footer">
	<div class="wrap footer-inner">
		<a class="wordmark" href="/">
			<img src="/media/slimflux.svg" alt="" width="30" height="30" />SlimFlux
		</a>
		<nav aria-label="Resources">
			{#each footerLinks as link (link.href)}
				<a href={link.href}>{link.label}</a>
			{/each}
			{#if gtmId}
				<button
					type="button"
					class="analytics-toggle"
					aria-pressed={isAnalyticsAllowed()}
					onclick={() => toggleAnalytics(gtmId)}
				>
					Allow usage analytics
				</button>
			{/if}
		</nav>
	</div>
</footer>
