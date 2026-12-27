<script lang="ts">
	import { structuredData } from '#lib/discovery.ts';
	interface Props {
		path: string;
		title: string;
		description: string;
		siteOrigin: string | null;
		gtmId: string | null;
	}

	let { path, title, description, siteOrigin, gtmId }: Props = $props();

	const ldJson = $derived(siteOrigin ? structuredData(siteOrigin, { path, title, description }) : null);
	const socialImage = $derived(siteOrigin ? new URL('/media/slimflux-social.png', siteOrigin).href : null);
	const socialImageAlt = 'SlimFlux, open-source SDK for private HLS video';

	const ldScriptTag = $derived(
		ldJson ? `<script type="application/ld+json">${ldJson}<` + `/script>` : null
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content={path === '/' ? 'website' : 'article'} />
	<meta property="og:site_name" content="SlimFlux" />
	<meta name="twitter:card" content={socialImage ? 'summary_large_image' : 'summary'} />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	{#if socialImage}
		<meta property="og:image" content={socialImage} />
		<meta property="og:image:type" content="image/png" />
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="627" />
		<meta property="og:image:alt" content={socialImageAlt} />
		<meta name="twitter:image" content={socialImage} />
		<meta name="twitter:image:alt" content={socialImageAlt} />
	{/if}
	{#if siteOrigin}
		<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
		<link rel="canonical" href={`${siteOrigin}${path}`} />
		<meta property="og:url" content={`${siteOrigin}${path}`} />
		{#if ldScriptTag}
			{@html ldScriptTag}
		{/if}
	{:else}
		<meta name="robots" content="noindex" />
	{/if}
	{#if gtmId}
		<meta name="gtm-id" content={gtmId} />
	{/if}
</svelte:head>
