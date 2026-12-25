<script lang="ts">
	import DocShell from '#lib/components/DocShell.svelte';
	import PageHead from '#lib/components/PageHead.svelte';
	import { examples, examplesHome } from '#lib/content.ts';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
</script>

<PageHead
	path={data.entry.path}
	title={`${data.entry.title} | SlimFlux`}
	description={data.entry.description}
	siteOrigin={data.siteOrigin}
	gtmId={data.gtmId}
/>

<DocShell sectionType="examples" indexMeta={examplesHome} entries={examples} entry={data.entry} />
