<script lang="ts">
	import { upstream } from '#lib/content.ts';
	import { evaluatedVersion as version } from '#lib/technical.ts';
	// Windows x64 congestion matrix in docs/ALPHA-2.md at v0.1.0-alpha.2.
	const runs = [
		{ buffer: 4, rate: 700, request: 587, display: 3965, dropped: 6 },
		{ buffer: 4, rate: 300, request: 4282, display: 7907, dropped: 3 },
		{ buffer: 12, rate: 700, request: 4326, display: 7946, dropped: 3 },
		{ buffer: 12, rate: 300, request: 421, display: 7911, dropped: 4 }
	];
</script>

<section id="measurements" data-chapter="Playback tests">
	<p class="kicker">Alpha.2 · Windows x64 · Local tests</p>
	<h2>What happens when bandwidth drops?</h2>
	<p>In four recorded runs, playback continued without a buffering pause. The browser requested a lower quality first, then finished playing buffered frames before the change appeared on screen.</p>
	<div class="figures">
		<div><strong>4 / 4</strong>Visible switches within 8 seconds</div>
		<div><strong>0 ms</strong>Rebuffering in each run</div>
		<div><strong>4 / 4</strong>Returned to higher quality after recovery</div>
	</div>
	<p>Each bar spans eight seconds from the bandwidth drop. The cyan segment ends when the player requests lower quality. The gray extension ends at the visible switch.</p>
	{#each runs as run (run.buffer + '-' + run.rate)}
		<div class="run">
			<strong>{run.buffer} s buffer · {run.rate} kbps</strong>
			<div class="bar" aria-hidden="true"><i style:width={run.display / 80 + '%'}></i><b style:width={run.request / 80 + '%'}></b></div>
			<span>Request {run.request} ms · Visible {run.display} ms · {run.dropped} frames dropped</span>
		</div>
	{/each}
	<p>With a 12-second buffer at 300 kbps, the player requested lower quality after 421 ms. It took another 7.49 seconds to appear. Track both times alongside dropped frames and stalls when tuning your own player.</p>
	<h3>Storage and delivery</h3>
	<p>In a separate virtual CDN test, 100 authorized requests produced 99 cache hits and one origin read. The gateway blocked unauthorized cache access. In a resumable upload test, the server accepted 32 MiB in 64 chunks and rejected eight replays.</p>
	<p>These results describe specific local fixtures. Network conditions, hardware and buffer timing can change them. <a href={`${upstream}/blob/v${version}/docs/ALPHA-2.md`}>Review the setup and repeat the tests ↗</a></p>
</section>

<style>
	section { max-width: 850px; margin-block: 48px; border-top: 1px solid var(--rule); padding-top: 34px; overflow-wrap: anywhere; }
	h3 { margin-top: 30px; }
	p { margin-block: 14px; }
	.figures { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,185px),1fr)); gap: 22px; margin-block: 28px; }
	.figures div, .run span { color: var(--muted); font-size: 14px; }
	.figures strong { display: block; color: var(--ink); font-size: 34px; letter-spacing: -.04em; }
	.run { margin-block: 22px; font-variant-numeric: tabular-nums; }
	.bar { position: relative; margin-block: 7px; height: 10px; background: var(--rule); border-radius: 4px; overflow: hidden; }
	.bar > * { position: absolute; inset: 0 auto 0 0; background: var(--ink); }
	.bar i { opacity: .38; }
	.bar b { background: var(--signal); }
</style>
