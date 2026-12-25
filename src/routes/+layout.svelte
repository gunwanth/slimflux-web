<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { initAnalytics } from '#lib/analytics.svelte.ts';
	import ChapterNav from '#lib/components/ChapterNav.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import Announcement from '#lib/components/Announcement.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import type { LayoutData } from './$types';

	interface Props {
		data: LayoutData;
		children: Snippet;
	}

	let { data, children }: Props = $props();

	$effect(() => {
		initAnalytics(data.gtmId);
	});
</script>

<a class="skip" href="#main">Skip to content</a>
<Announcement />
<SiteHeader />
{@render children()}
<ChapterNav />
<SiteFooter gtmId={data.gtmId} />
