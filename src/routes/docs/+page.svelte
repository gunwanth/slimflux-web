<script lang="ts">
	import DocShell from '#lib/components/DocShell.svelte';
	import PageHead from '#lib/components/PageHead.svelte';
	import { docsHome, documentation } from '#lib/content.ts';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
</script>

<PageHead
	path={docsHome.path}
	title={docsHome.title}
	description={docsHome.description}
	siteOrigin={data.siteOrigin}
	gtmId={data.gtmId}
/>

<DocShell sectionType="docs" indexMeta={docsHome} entries={documentation} />
