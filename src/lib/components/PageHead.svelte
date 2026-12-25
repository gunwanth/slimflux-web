<script lang="ts">
	interface Props {
		path: string;
		title: string;
		description: string;
		siteOrigin: string | null;
		gtmId: string | null;
	}

	let { path, title, description, siteOrigin, gtmId }: Props = $props();

	const ldJson = $derived(
		siteOrigin
			? JSON.stringify({
					'@context': 'https://schema.org',
					'@type':
						path === '/'
							? 'WebSite'
							: /^\/(docs|examples)\/$/.test(path)
								? 'CollectionPage'
								: 'TechArticle',
					name: title,
					description,
					url: siteOrigin + path
				}).replaceAll('<', '\\u003c')
			: null
	);

	const ldScriptTag = $derived(
		ldJson ? `<script type="application/ld+json">${ldJson}<` + `/script>` : null
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	{#if siteOrigin}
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
