import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const SKIP_DIRS = new Set(['.git', 'node_modules', '.svelte-kit', '.wrangler', 'dist']);

const ALLOWED_ROOT_FILES = new Set([
	'.env.example',
	'.gitignore',
	'README.md',
	'package.json',
	'package-lock.json',
	'tsconfig.json',
	'vite.config.ts',
	'wrangler.jsonc'
]);

const FORBIDDEN_EXTENSIONS = new Set([
	'.bat',
	'.cmd',
	'.ps1',
	'.vbs',
	'.exe',
	'.dll',
	'.scr',
	'.msi',
	'.com',
	'.sh'
]);

const FORBIDDEN_LIFECYCLE_SCRIPTS = new Set([
	'preinstall',
	'install',
	'postinstall',
	'prepare',
	'prepublish',
	'prepublishOnly',
	'prepack',
	'postpack'
]);

const SCAN_EXTENSIONS = new Set([
	'.js',
	'.mjs',
	'.cjs',
	'.ts',
	'.mts',
	'.cts',
	'.svelte',
	'.html',
	'.yml',
	'.yaml',
	'.json',
	'.jsonc'
]);

const TEXT_CODE_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.svelte']);

const MALICIOUS_CODE_PATTERNS = [
	{ name: 'eval() call', pattern: /\beval\s*\(/ },
	{ name: 'Function constructor', pattern: /\b(?:new\s+)?Function\s*\(/ },
	{ name: 'base64-decoded env payload', pattern: /\batob\s*\(\s*process\.env\b/ },
	{ name: 'Buffer-decoded env payload', pattern: /Buffer\.from\s*\(\s*process\.env\b/ },
	{ name: 'unexpected node-fetch import', pattern: /['"`]node-fetch['"`]/ },
	{ name: 'child_process execution', pattern: /['"`](?:node:)?child_process['"`]/ },
	{ name: 'hex obfuscated identifier', pattern: /\b_0x[a-f0-9]{4,}\b/i },
	{ name: 'shell pipe download', pattern: /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sh|bash|zsh|node|pwsh|powershell)\b/i }
];

const DANGEROUS_SCRIPT_PATTERNS = [
	{ name: 'node init dropper', pattern: /\bnode\s+init\b/i },
	{ name: 'remote download command', pattern: /\b(?:curl|wget|Invoke-WebRequest|iwr|irm)\b/i },
	{ name: 'shell/eval invocation', pattern: /\b(?:powershell|pwsh|cmd\.exe|bash\s+-c|sh\s+-c|eval|base64|atob)\b/i },
	{ name: 'inline URL in npm script', pattern: /https?:\/\//i }
];

function walk(dir, rootDir, out = []) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (SKIP_DIRS.has(entry.name)) continue;
		const fullPath = join(dir, entry.name);
		if (entry.isDirectory()) {
			walk(fullPath, rootDir, out);
		} else if (entry.isFile()) {
			out.push(relative(rootDir, fullPath).replaceAll('\\', '/'));
		}
	}
	return out;
}

export function scanRepository(rootDir = process.cwd()) {
	const findings = [];
	const files = walk(rootDir, rootDir);

	// 1. Check root files and forbidden files anywhere
	for (const rel of files) {
		const parts = rel.split('/');
		const base = parts.at(-1);
		const ext = extname(base).toLowerCase();

		if (parts.length === 1 && !ALLOWED_ROOT_FILES.has(base)) {
			findings.push(`Unexpected root file "${rel}" is not in the allowed root file list.`);
		}

		if (/^\.env(?:\..+)?$/.test(base) && base !== '.env.example') {
			findings.push(`Forbidden environment file "${rel}" must never be stored in the repository.`);
		}

		if (FORBIDDEN_EXTENSIONS.has(ext) && parts[0] !== '.githooks') {
			findings.push(`Forbidden executable or shell script "${rel}" detected.`);
		}

		if (parts.length === 1 && ext === '' && !base.startsWith('.')) {
			findings.push(`Extensionless root file "${rel}" is forbidden.`);
		}
	}

	// 2. Check .gitignore protects .env files
	const gitignorePath = join(rootDir, '.gitignore');
	if (!existsSync(gitignorePath)) {
		findings.push('Missing .gitignore file.');
	} else {
		const lines = readFileSync(gitignorePath, 'utf8')
			.split(/\r?\n/)
			.map((line) => line.trim());
		if (!lines.includes('.env')) findings.push('.gitignore must ignore ".env".');
		if (!lines.includes('.env.*')) findings.push('.gitignore must ignore ".env.*".');
		if (lines.includes('config.bat')) findings.push('Suspicious "config.bat" entry found in .gitignore.');
	}

	// 3. Check package.json scripts and package-lock.json integrity
	const pkgPath = join(rootDir, 'package.json');
	const lockPath = join(rootDir, 'package-lock.json');
	if (existsSync(pkgPath)) {
		let pkg;
		try {
			pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
		} catch (error) {
			findings.push(`Invalid package.json: ${error.message}`);
		}

		if (pkg) {
			for (const [name, cmd] of Object.entries(pkg.scripts ?? {})) {
				if (FORBIDDEN_LIFECYCLE_SCRIPTS.has(name)) {
					findings.push(`Forbidden npm lifecycle script "${name}" in package.json.`);
				}
				if (typeof cmd !== 'string') {
					findings.push(`Non-string script "${name}" in package.json.`);
					continue;
				}
				for (const { name: ruleName, pattern } of DANGEROUS_SCRIPT_PATTERNS) {
					if (pattern.test(cmd)) {
						findings.push(`Suspicious command (${ruleName}) in package.json script "${name}": ${cmd}`);
					}
				}
			}

			if (existsSync(lockPath)) {
				try {
					const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
					const rootLock = lock.packages?.[''] ?? {};
					for (const field of ['dependencies', 'devDependencies']) {
						const pkgDeps = pkg[field] ?? {};
						const lockDeps = rootLock[field] ?? {};
						for (const [dep, range] of Object.entries(pkgDeps)) {
							if (lockDeps[dep] !== range) {
								findings.push(
									`Dependency "${dep}" (${range}) in package.json ${field} does not match package-lock.json (${lockDeps[dep] ?? 'missing'}).`
								);
							}
						}
					}
				} catch (error) {
					findings.push(`Invalid package-lock.json: ${error.message}`);
				}
			}
		}
	}

	// 4. Scan code, configs, and workflows
	for (const rel of files) {
		if (
			rel === 'package-lock.json' ||
			rel === 'scripts/security-guard.mjs' ||
			rel === 'scripts/security-guard.test.mjs'
		) {
			continue;
		}

		const ext = extname(rel).toLowerCase();
		if (!SCAN_EXTENSIONS.has(ext)) continue;

		const content = readFileSync(join(rootDir, rel), 'utf8');

		for (const { name: ruleName, pattern } of MALICIOUS_CODE_PATTERNS) {
			if (pattern.test(content)) {
				findings.push(`Suspicious pattern (${ruleName}) found in "${rel}".`);
			}
		}

		if (/^vite\.config\./.test(rel)) {
			if (/\bfetch\s*\(|import\s*\(\s*['"`](?:node-fetch|https?|child_process)/.test(content)) {
				findings.push(`Network or dynamic code loading is forbidden in "${rel}".`);
			}
		}

		if (TEXT_CODE_EXTENSIONS.has(ext)) {
			const lines = content.split(/\r?\n/);
			for (let i = 0; i < lines.length; i++) {
				if (lines[i].length > 2500) {
					findings.push(`Possible obfuscated single-line payload in "${rel}" (line ${i + 1}, ${lines[i].length} chars).`);
					break;
				}
			}
			const hexEscapes = content.match(/\\x[0-9a-fA-F]{2}/g);
			if (hexEscapes && hexEscapes.length >= 12) {
				findings.push(`Suspicious hex-escaped string sequence (${hexEscapes.length} matches) in "${rel}".`);
			}
		}

		if (rel.startsWith('.github/workflows/') && (ext === '.yml' || ext === '.yaml')) {
			if (/contents\s*:\s*write|permissions\s*:\s*write-all/i.test(content)) {
				findings.push(`Workflow "${rel}" requests write access to repository contents; unattended writes to main are forbidden.`);
			}
			if (/\bgit\s+push\b/i.test(content)) {
				findings.push(`Workflow "${rel}" contains "git push"; automated pushes without manual approval are forbidden.`);
			}
			for (const match of content.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)) {
				const ref = match[1];
				if (!ref.startsWith('./') && !/@[0-9a-f]{40}$/i.test(ref)) {
					findings.push(`Workflow "${rel}" uses unpinned GitHub Action "${ref}" (must pin to a 40-char commit SHA).`);
				}
			}
		}
	}

	return findings;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const findings = scanRepository(process.cwd());
	if (findings.length > 0) {
		console.error('SECURITY GUARD FAILED:');
		for (const finding of findings) {
			console.error(' - ' + finding);
		}
		process.exitCode = 1;
	} else {
		console.log('Security guard passed: no malicious scripts, unauthorized files, or tampered configs found.');
	}
}
