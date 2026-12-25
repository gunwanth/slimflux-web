<script lang="ts">
	import { onMount } from 'svelte';
	import { evaluatedVersion } from '#lib/technical.ts';
	const checks = [
		['Media tools', 'Run doctor() on each worker image and encode a representative clip.'],
		['Storage', 'Keep media outside public serving. Verify staging capacity and cleanup after an interrupted upload.'],
		['Access', 'Test an enrolled viewer, a signed-out visitor, an expired session and a revoked viewer on playlists and fragments.'],
		['Key handling', 'For encrypted assets, verify authorized key delivery and keep key material out of caches and logs.'],
		['Workers', 'For queued jobs, verify Redis connectivity, concurrency limits and recovery after a worker restart.'],
		['Playback', 'Exercise seeking, captions, session renewal and degraded bandwidth on your target browsers.'],
		['Monitoring', 'Record startup time, dropped frames, rebuffer ratio and failed jobs without recording credentials.'],
		['Recovery', 'Test rollback with a previously published asset and document who handles playback incidents.']
	];
	const key = 'slimflux-readiness-' + evaluatedVersion;
	let selected = $state<string[]>([]);
	let temporary = $state(false);
	onMount(() => {
		try {
			const stored = JSON.parse(localStorage.getItem(key) ?? '[]');
			if (Array.isArray(stored)) selected = checks.map(([name]) => name).filter(name => stored.includes(name));
		} catch { temporary = true; }
	});
	function toggle(name: string) {
		selected = selected.includes(name) ? selected.filter(value => value !== name) : [...selected, name];
		try { localStorage.setItem(key, JSON.stringify(selected)); } catch { temporary = true; }
	}
</script>

<p aria-live="polite">{selected.length} of {checks.length} reviewed · {temporary ? 'Session only' : 'Local review'}</p>
<progress value={selected.length} max={checks.length} aria-label="Checks reviewed"></progress>
{#each checks as [name, detail] (name)}
	<label><input type="checkbox" checked={selected.includes(name)} onchange={() => toggle(name)} />
		<span><strong>{name}</strong>{detail}</span>
	</label>
{/each}
<p>These checks record your review. Validate production capacity with your own assets and infrastructure.</p>

<style>
	label { cursor: pointer; display: flex; align-items: baseline; gap: 14px; padding: 16px 0; border-bottom: 1px solid var(--rule); color: var(--muted); }
	strong { display: block; color: var(--ink); }
	input, progress { accent-color: var(--signal); }
	input { width: 17px; height: 17px; flex: none; }
	progress { width: 100%; height: 8px; }
</style>
