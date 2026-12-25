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
	path={examplesHome.path}
	title={examplesHome.title}
	description={examplesHome.description}
	siteOrigin={data.siteOrigin}
	gtmId={data.gtmId}
/>

<DocShell sectionType="examples" indexMeta={examplesHome} entries={examples} />
