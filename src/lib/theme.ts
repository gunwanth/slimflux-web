export function readTheme(): 'light' | 'dark' {
	return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function setTheme(theme: 'light' | 'dark') {
	document.documentElement.dataset.theme = theme;
	document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101214' : '#fafafa');
	try { localStorage.setItem('slimflux-theme', theme); } catch { /* The current page still uses the selected theme. */ }
}
