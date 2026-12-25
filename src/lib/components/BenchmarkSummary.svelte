<div class="metrics">
	{#each [
		['56.33%', 'Output size reduction', 'libx264 · 270 frames'],
		['0 ms', 'Rebuffering', 'Four congestion runs'],
		['99 / 100', 'Cache hits', 'Simulated CDN requests'],
		['4 / 4', 'Visible switches within 8 s', 'Lower quality after throttling']
	] as [value, label, context] (label)}
		<div><strong>{value}</strong>{label}<small>{context}</small></div>
	{/each}
</div>
<style>
	.metrics { display: grid; grid-template-columns: repeat(4, 1fr); margin-block: 26px; gap: 20px; }
	.metrics div { display: grid; align-content: start; border-top: 1px solid var(--rule); padding-block: 12px; font-size: 15px; }
	strong { font-size: clamp(30px, 3vw, 44px); letter-spacing: -.045em; color: var(--signal); }
	small { margin-top: 5px; color: var(--muted); }
	@media (max-width: 880px) { .metrics { grid-template-columns: 1fr 1fr; } }
</style>
