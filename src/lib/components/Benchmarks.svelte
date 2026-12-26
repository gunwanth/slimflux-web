<script lang="ts">
	import BenchmarkSummary from './BenchmarkSummary.svelte';
	import PlaybackResults from './PlaybackResults.svelte';
	import CodeBlock from './CodeBlock.svelte';
	import { upstream } from '#lib/content.ts';
	import { evaluatedVersion } from '#lib/technical.ts';
	const benchmarkSource = `${upstream}/blob/v${evaluatedVersion}/`;
	const comparisons = [
		{ label: 'Output bytes', values: [3685466, 5165044], unit: '' },
		{ label: 'Encode time', values: [14.772, 15.486], unit: ' s' },
		{ label: '720p SSIM', values: [0.991960, 0.990376], unit: '' }
	];
	let metric = $state(comparisons[0]);
</script>
<BenchmarkSummary />
<p>Separate local tests on Windows x64. These numbers describe the recorded fixtures. Your input, hardware and network will affect the results.</p>
<section id="encoding" data-chapter="Encoding">
	<h2>Software and hardware encoding</h2>
	<p>Both runs kept all 270 frames in four renditions. Output bytes cover the entire ladder. SSIM measures similarity to the original at 720p only, with 1 indicating an exact match.</p>
	<div role="group" aria-label="Compare encoders">
		{#each comparisons as item (item.label)}
			<button type="button" aria-pressed={metric.label === item.label} onclick={() => metric = item}>{item.label}</button>
		{/each}
	</div>
	<div aria-live="polite">
		{#each ['libx264 · CRF 24', 'Intel QSV'] as name, i (name)}
			<div class="value">{name}<strong>{metric.values[i].toLocaleString('en-US', {maximumFractionDigits: 6})}{metric.unit}</strong></div>
			<div class="scale"><div style:width={100 * metric.values[i] / (metric.label === '720p SSIM' ? 1 : Math.max(...metric.values)) + '%'}></div></div>
		{/each}
	</div>
	<p>Output was 56.33% smaller than the source for libx264 and 38.80% smaller for QSV. The two encoders used different rate controls. Repeat on your target machine before selecting a preset.</p>
</section>
<PlaybackResults />
<section id="memory" data-chapter="Memory">
	<h2>Upload memory</h2>
	<p>A 16 MiB input reached 60 MiB peak resident memory. A 256 MiB input reached 72 MiB. Each test used a fresh Node process and 1 MiB chunks with streaming verification. These figures exclude FFmpeg.</p>
</section>
<section id="repeat" data-chapter="Repeat tests">
	<h2>Repeat the playback test</h2>
	<p>Use the <a href="/docs/quickstart/">v{evaluatedVersion} checkout</a> with local Chrome installed. Stop the demo first. The strict check fails if a visible downgrade takes more than two four-second segments.</p>
	<CodeBlock label="From the SDK root" code={'npm run packages\nnode tests/congestion.mjs --policy --matrix --require-two-segments'} />
	<p><a href={benchmarkSource + 'docs/ALPHA-2.md'}>Read the evaluation report ↗</a> · <a href="/docs/api/#browser">Measure your own player →</a></p>
</section>
<style>
	section { max-width: 850px; border-top: 1px solid var(--rule); padding-top: 32px; margin: 42px 0; }
	[role=group] { display: flex; gap: 8px; flex-wrap: wrap; margin-block: 24px; }
	button { padding: 10px 14px; background: var(--paper-alt); border: 1px solid var(--rule); color: var(--ink); border-radius: 8px; }
	button[aria-pressed=true] { color: var(--on-signal); background: var(--signal); }
	.value { display: flex; justify-content: space-between; font-variant-numeric: tabular-nums; }
	.scale { background: var(--rule); border-radius: 5px; overflow: hidden; margin: 8px 0 20px; }
	.scale div { height: 10px; background: var(--signal); }
	@media (prefers-reduced-motion: no-preference) { .scale div { transition: width .42s var(--ease-out-quart); } }
</style>
