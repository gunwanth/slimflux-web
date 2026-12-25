<script lang="ts">
	import { onMount } from 'svelte';
	import { trackEvent } from '#lib/analytics.svelte.ts';

	interface Props {
		label: string;
		code: string;
	}

	let { label, code }: Props = $props();

	let hydrated = $state(false);
	let status = $state('');
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	onMount(() => {
		hydrated = true;
		return () => {
			if (timer) clearTimeout(timer);
		};
	});

	async function copyCode() {
		status = '';
		if (timer) clearTimeout(timer);
		try {
			await navigator.clipboard.writeText(code);
			status = 'Copied to clipboard.';
			copied = true;
			trackEvent('code_copy');
			timer = setTimeout(() => {
				copied = false;
			}, 1800);
		} catch {
			copied = false;
			status = 'Could not copy automatically. Select and copy the text.';
		}
	}
</script>

<div class="terminal snippet" data-copy-block>
	<div class="terminal-heading">
		<span>{label}</span>
		<button
			type="button"
			class={['copy', copied && 'is-copied']}
			aria-label={`Copy ${label}`}
			hidden={!hydrated}
			onclick={copyCode}
		>
			{copied ? 'Copied' : 'Copy'}
		</button>
	</div>
	<pre><code>{code}</code></pre>
	<p class="copy-feedback mono" role="status">{status}</p>
</div>
