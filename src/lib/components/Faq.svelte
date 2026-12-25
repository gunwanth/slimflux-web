<script lang="ts">
	import { questions } from '#lib/handbook.ts';
	import { waterfall } from '#lib/waterfall.ts';
	let { compact = false }: { compact?: boolean } = $props();
</script>

{#each questions.slice(0, compact ? 4 : undefined) as [question, answer] (question)}
	<details class="waterfall" {@attach waterfall}>
		<summary>{question}<span class="pull" aria-hidden="true"></span></summary>
		<div class="drop-body"><p>{answer}</p></div>
	</details>
{/each}

<style>
	details { border-top: 1px solid var(--rule); }
	summary { padding: 9px 0; font-weight: 600; }
	p { margin: 0 0 20px; max-width: 70ch; color: var(--muted); }
</style>
