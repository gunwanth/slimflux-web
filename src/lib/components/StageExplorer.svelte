<script lang="ts">
	import { stages } from '#lib/technical.ts';
	let selected = $state(0);
</script>

<div class="stage-explorer">
	<div class="stage-controls" role="group" aria-label="Pipeline stage">
		{#each stages as stage, index (stage.name)}
			<button type="button" aria-pressed={index === selected} onclick={() => (selected = index)}>
				<span class="mono">{String(index + 1).padStart(2, '0')}</span>
				{stage.name}
			</button>
		{/each}
	</div>
	<div class="stage-detail" aria-live="polite">
		{#key selected}
			<div class="stage-enter">
				<p class="kicker">{stages[selected].owner}</p>
				<h3>{stages[selected].name}</h3>
				<p>{stages[selected].detail}</p>
			</div>
		{/key}
	</div>
</div>
