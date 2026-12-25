<script lang="ts">
	import { onMount } from 'svelte';
	import { trackEvent } from '#lib/analytics.svelte.ts';
	import { installTargets } from '#lib/content.ts';

	let hydrated = $state(false);
	let activeId = $state(installTargets[0].id);
	let status = $state('');
	let copiedId = $state<string | null>(null);
	let tabButtons: Array<HTMLButtonElement | undefined> = [];
	let timer: ReturnType<typeof setTimeout> | undefined;

	onMount(() => {
		hydrated = true;
		return () => {
			if (timer) clearTimeout(timer);
		};
	});

	function selectTab(id: string) {
		activeId = id;
		status = '';
		copiedId = null;
	}

	function handleTabKeydown(event: KeyboardEvent, index: number) {
		const count = installTargets.length;
		const destinations: Record<string, number> = {
			ArrowLeft: (index + count - 1) % count,
			ArrowRight: (index + 1) % count,
			Home: 0,
			End: count - 1
		};
		const destination = destinations[event.key];
		if (!Number.isInteger(destination)) return;
		event.preventDefault();
		const target = installTargets[destination];
		selectTab(target.id);
		tabButtons[destination]?.focus();
	}

	async function copyCommand(id: string, command: string) {
		status = '';
		if (timer) clearTimeout(timer);
		let message: string;
		try {
			await navigator.clipboard.writeText(command);
			message = 'Install command copied.';
			copiedId = id;
			trackEvent('install_copy');
			timer = setTimeout(() => {
				copiedId = null;
			}, 1800);
		} catch {
			copiedId = null;
			message = 'Could not copy automatically. Select and copy the text.';
		}
		if (activeId === id) {
			status = message;
		}
	}
</script>

<div class="terminal" data-copy-block>
	<div class="tabs" role="tablist" aria-label="Install target" hidden={!hydrated}>
		{#each installTargets as target, index (target.id)}
			<button
				bind:this={tabButtons[index]}
				type="button"
				id={target.tabId}
				role="tab"
				aria-selected={activeId === target.id}
				aria-controls={target.id}
				tabindex={activeId === target.id ? 0 : -1}
				onclick={() => selectTab(target.id)}
				onkeydown={(event) => handleTabKeydown(event, index)}
			>
				{target.tabLabel}
			</button>
		{/each}
	</div>

	{#each installTargets as target (target.id)}
		<div
			class="install-panel"
			id={target.id}
			role="tabpanel"
			aria-labelledby={target.tabId}
			hidden={hydrated && activeId !== target.id}
		>
			<div class="terminal-heading">
				<span>{target.heading}</span>
				<button
					class={['copy', copiedId === target.id && 'is-copied']}
					type="button"
					aria-label={target.copyAriaLabel}
					hidden={!hydrated}
					onclick={() => copyCommand(target.id, target.command)}
				>
					{copiedId === target.id ? 'Copied' : 'Copy'}
				</button>
			</div>
			<pre><code><span class="command-name">{target.command.split(' ')[0]}</span>{target.command.slice(target.command.indexOf(' '))}</code></pre>
		</div>
	{/each}

	<p id="copy-status" class="mono" role="status">{status}</p>
</div>
