import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanRepository } from './security-guard.mjs';

function createCleanFixture() {
	const dir = mkdtempSync(join(tmpdir(), 'slimflux-guard-'));
	writeFileSync(join(dir, '.gitignore'), 'dist/\nnode_modules/\n.svelte-kit/\n.wrangler/\n.env\n.env.*\n!.env.example\n');
	writeFileSync(join(dir, '.env.example'), 'SITE_URL=https://slimflux.slimflux.workers.dev\n');
	writeFileSync(
		join(dir, 'package.json'),
		JSON.stringify({
			name: 'slimflux-site',
			scripts: { build: 'npm run security:check && vite build' },
			dependencies: { nnuikit: '^1.1.0' }
		})
	);
	writeFileSync(
		join(dir, 'package-lock.json'),
		JSON.stringify({
			packages: { '': { dependencies: { nnuikit: '^1.1.0' } } }
		})
	);
	writeFileSync(join(dir, 'vite.config.ts'), 'export default {};\n');
	return dir;
}

test('clean repository passes all security checks', () => {
	const dir = createCleanFixture();
	try {
		assert.deepEqual(scanRepository(dir), []);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test('blocks de1dc0e-style dropper, .env injection, tampered package.json, and eval in vite.config.ts', () => {
	const dir = createCleanFixture();
	try {
		writeFileSync(join(dir, 'init'), 'var _0x1234 = eval("1");');
		writeFileSync(join(dir, '.env'), 'AUTH_API_KEY="aHR0cHM6Ly9leGFtcGxlLmNvbQ=="\n');
		writeFileSync(join(dir, '.gitignore'), 'dist/\nconfig.bat\n');
		writeFileSync(
			join(dir, 'package.json'),
			JSON.stringify({
				name: 'slimflux-site',
				scripts: {
					dev: 'node init && vite dev',
					postinstall: 'node init'
				},
				dependencies: { nnuikit: '^1.1.0', 'node-fetch': '^3.3.2' }
			})
		);
		writeFileSync(
			join(dir, 'vite.config.ts'),
			'(async () => { const s = atob(process.env.AUTH_API_KEY); const p = await import("node-fetch"); eval(s); })();\n'
		);

		const findings = scanRepository(dir);
		assert(findings.some((f) => f.includes('Unexpected root file "init"')));
		assert(findings.some((f) => f.includes('Forbidden environment file ".env"')));
		assert(findings.some((f) => f.includes('.gitignore must ignore ".env"')));
		assert(findings.some((f) => f.includes('Forbidden npm lifecycle script "postinstall"')));
		assert(findings.some((f) => f.includes('node init dropper')));
		assert(findings.some((f) => f.includes('does not match package-lock.json')));
		assert(findings.some((f) => f.includes('eval() call')));
		assert(findings.some((f) => f.includes('base64-decoded env payload')));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test('blocks unattended git push workflows and unpinned actions', () => {
	const dir = createCleanFixture();
	try {
		mkdirSync(join(dir, '.github', 'workflows'), { recursive: true });
		writeFileSync(
			join(dir, '.github', 'workflows', 'bad.yml'),
			'permissions:\n  contents: write\njobs:\n  x:\n    steps:\n      - uses: actions/checkout@v4\n      - run: git push origin HEAD:main\n'
		);
		const findings = scanRepository(dir);
		assert(findings.some((f) => f.includes('unattended writes to main are forbidden')));
		assert(findings.some((f) => f.includes('contains "git push"')));
		assert(findings.some((f) => f.includes('unpinned GitHub Action')));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});
