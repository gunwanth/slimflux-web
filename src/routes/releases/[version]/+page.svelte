<script lang="ts">
	import PageHead from '#lib/components/PageHead.svelte';
	import ReleaseNotes from '#lib/components/ReleaseNotes.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<PageHead path={'/releases/' + data.item.version + '/'} title={'SlimFlux v' + data.item.version + ' | Release notes'}
	description={`SlimFlux v${data.item.version} release notes. ${data.item.sections[0].summary}`} siteOrigin={data.siteOrigin} gtmId={data.gtmId} />
<main class="wrap technical-page" id="main">
	<header class="technical-header" id="overview" data-chapter="Overview">
		<p class="kicker"><a href="/releases/">Latest release</a> / Archive</p>
		<h1>SlimFlux v{data.item.version}</h1>
	</header>
	<ReleaseNotes item={data.item} />
</main>
