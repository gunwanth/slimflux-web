const STORAGE_KEY = 'slimflux-analytics';

const DENIED_CONSENT = {
	analytics_storage: 'denied',
	ad_storage: 'denied',
	ad_user_data: 'denied',
	ad_personalization: 'denied'
} as const;

let analyticsAllowed = $state(false);
let initializedGtmId: string | null = null;

function tag(..._args: unknown[]) {
	window.dataLayer = window.dataLayer || [];
	// eslint-disable-next-line prefer-rest-params
	window.dataLayer.push(arguments);
}

function enableGtm(id: string) {
	if (initializedGtmId === id) return;
	initializedGtmId = id;
	analyticsAllowed = true;
	window.dataLayer = window.dataLayer || [];
	tag('consent', 'default', DENIED_CONSENT);
	tag('consent', 'update', { analytics_storage: 'granted' });
	window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
	const script = document.createElement('script');
	script.async = true;
	script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
	document.head.append(script);
}

export function isAnalyticsAllowed(): boolean {
	return analyticsAllowed;
}

export function initAnalytics(gtmId: string | null): void {
	if (!gtmId || typeof window === 'undefined') return;
	let saved: string | null = null;
	try {
		saved = localStorage.getItem(STORAGE_KEY);
	} catch {
		/* Keep analytics off by default. */
	}
	if (saved === 'allow') {
		enableGtm(gtmId);
	}
}

export function toggleAnalytics(gtmId: string | null): void {
	if (!gtmId || typeof window === 'undefined') return;
	const next = !analyticsAllowed;
	try {
		localStorage.setItem(STORAGE_KEY, next ? 'allow' : 'deny');
	} catch {
		/* Session preference only. */
	}
	if (next) {
		enableGtm(gtmId);
	} else {
		analyticsAllowed = false;
		tag('consent', 'update', DENIED_CONSENT);
		location.reload();
	}
}

export function trackEvent(event?: string): void {
	if (!event || !analyticsAllowed || typeof window === 'undefined') return;
	window.dataLayer = window.dataLayer || [];
	window.dataLayer.push({ event });
}
