# SlimFlux website

Public website and documentation are available at [slimflux.slimflux.workers.dev](https://slimflux.slimflux.workers.dev/).

This site introduces the [SlimFlux video SDK](https://github.com/gunwanth/SlimFlux). It is built with SvelteKit, Svelte 5, TypeScript, and `@sveltejs/adapter-static` and compiles to a pure static bundle with Node.js (no Python runtime required).

## Local development and preview

Install dependencies with `npm install`, then from the workspace root run:

- `npm run dev` to start the local Vite dev server on [http://127.0.0.1:5173](http://127.0.0.1:5173)
- `npm run check` to sync SvelteKit types and run `svelte-check`
- `npm run build` to prerender the static site into `dist/`
- `npm run preview` to build and preview the static output on [http://127.0.0.1:8000](http://127.0.0.1:8000)

The static build includes the homepage, documentation and examples, interactive benchmarks, architecture, roles, reference links and versioned release notes. Docs version badges, install commands, queue peer ranges, upgrade guides and GitHub doc links follow the latest published SDK release synced into `src/lib/releases.json`. Local benchmark measurements remain scoped to the tested `evaluatedVersion` in `src/lib/technical.ts`.

Use Ctrl+K or Command+K to search. Click a disclosure or press Enter or Space to open it. Drag its chevron down to expand or up to close. The bottom mobile page outline opens upward. Reduced motion skips the animation. Checklist progress is local to the browser and guide version.

## Build and deployment

Run `npm run check` and `npm run build` with Node.js 22+. The prerendered output is written to `dist/`. Set `SITE_URL` to the final public origin before building for deployment. The build uses it for canonical and Open Graph URLs, `robots.txt`, and `sitemap.xml`. Preview builds without `SITE_URL` are marked `noindex`.

The production Cloudflare Worker is `slimflux`. Its build command is `npm run build:release` and its deploy command is `npx wrangler deploy`. Set the build variable `SITE_URL=https://slimflux.slimflux.workers.dev`. The checked-in Wrangler configuration uploads the generated `dist/` assets without running a second framework build. Configure preview deployments separately from production.

The landing page puts SDK install commands next to the introduction. Guides, architecture, role responsibilities, release notes, and application examples describe how to integrate the SDK.

To enable analytics, set `GTM_ID` to the real container ID at build time. The footer allows visitors to enable or disable analytics. The site loads GTM after opt-in and emits named interactions without code, asset IDs, or session data. Configure analytics tags to require analytics consent and verify them in the real container before launch.

Publish the contents of `dist/` on a static host with directory index support. Confirm the final origin, then verify indexing and performance on the deployed site.

## Search and AI discovery

Set `SITE_URL` to the public origin for production builds only. The build renders public page titles, descriptions, canonical URLs, SDK and page metadata, and the questions shown in the FAQ. The sitemap lists HTML routes. The optional `/llms.txt` directory links to guides, evaluations and tagged releases. It is a reading aid, not an indexing requirement.

Without `SITE_URL`, previews keep their noindex directive, block crawler access via robots.txt and omit public URLs from the sitemap and directory. Protect private previews with host access controls. Robots directives do not authenticate visitors.

Every build runs `npm run check:discovery` on the generated HTML. When running it separately, use the same `SITE_URL` setting used to build. After a public deployment, confirm the production host serves the generated robots.txt and sitemap.xml, permits search crawlers at the CDN, and returns the expected canonical origin. Submit the sitemap in Google Search Console and Bing Webmaster Tools if you manage those properties. Monitor crawl and indexing reports separately from AI referrals.

## Release-driven builds

The website stays separate from the SDK workspace. The SDK repository guard permits only its three package manifests. Use Node 22.23.1 or later and install dependencies with `npm ci` in this website directory.

- Use `npm run build` for an offline build from the checked-in snapshot.
- Use `npm run build:release` for production. This tests the parser, reads all public GitHub releases from gunwanth/SlimFlux, verifies the newest version on npm for all three packages, writes `src/lib/releases.json` and prerenders `dist/`. Publish only after success. A failed sync preserves the previous snapshot.
- The latest publication date determines the featured version, including prereleases. Drafts and tags outside the vX.Y.Z or vX.Y.Z-suffix format are skipped. The archive reflects published GitHub releases, not bare Git tags.
- The announcement lasts seven days from publication. Dismissal is stored per browser for the displayed version. Preview a release by running the build and serving the result with `npm run preview`.

### One-time host connection

1. Connect the website source to a static host at a domain root. Use `npm run build:release` as its build command and `dist` as its output. Set `SITE_URL` to the public origin. An optional read-only GitHub token in `GITHUB_TOKEN` raises the GitHub API rate limit.
2. Create an HTTPS POST deploy hook on that host. Store its URL as the GitHub Actions secret `SLIMFLUX_SITE_DEPLOY_HOOK` in gunwanth/SlimFlux. Never put it in client code or a committed file.
3. Include `.github/workflows/website.yml` on the SDK default branch. Use the manual Refresh SlimFlux website action to check the connection. The workflow skips deployment without the hook. A successful request means the host accepted the build. Verify the host build log and public site separately.

When replacing a Worker, update `SLIMFLUX_SITE_DEPLOY_HOOK` to the deploy hook for the new Worker. A successful request to an older hook does not establish that the new website was rebuilt.

The website repository also runs **Sync SDK releases** at minute 23 of each hour and on manual dispatch. It verifies all three npm packages, then commits only changed release content to trigger the connected Cloudflare Git build. This provides a backup to the SDK deploy hook. GitHub schedules can be delayed and may be disabled after inactivity, so monitor the workflow history.

The public `/build-info.json` file records the Worker, public origin, SDK version, channel, build time and source commit. Use it to distinguish a fresh deployment from an accepted hook request.

### Publishing content

Publish the matching server, auth and playback packages, then publish a GitHub release such as `v1.0.1-alpha.2`. A tag or npm publication alone does not announce a release. The workflow waits up to roughly 15 minutes for registry propagation. Rerun it manually if publication takes longer. If another workflow creates the release with GitHub's default token, explicitly dispatch the refresh workflow as well.

Use Markdown headings for Features, API, Migration, Examples, Architecture, Performance or Security as applicable. Include fenced code samples and measured results with test conditions. Use absolute links. The site renders these sections, highlights migration and security notices, links relevant sections from docs, examples and architecture, and shows the first three summaries on the homepage. It does not invent benchmarks or rewrite existing tutorials. The original interactive playback chart is scoped to 0.1.0-alpha.2.
