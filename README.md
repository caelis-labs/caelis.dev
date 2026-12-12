# Caelis Labs website

The bilingual project hub and documentation site at https://caelis.dev. Built with Astro and Starlight; pages are static HTML, CSS, JavaScript, and assets. Cloudflare Pages Functions resolve the latest Caelis Bot download and retire removed product URLs. Reading the website needs no account. Using a model service requires its own connection and account where applicable.

The promotion order is **Caelis → Caelis Bot → ACP Go SDK → Desktop World**. `src/data/projects.json` owns this order and the shared product copy. Only those public projects are included. Product availability is described by release status and supported platforms. Public download links resolve the latest stable release, and module installation commands use `@latest`; landing pages and documentation headers do not display a manually maintained current version. Documentation source snapshots remain pinned to public revisions for review and reproducible builds. A new component release alone does not require a website edit.

## Develop and validate

Use Node.js **22.23.4 or later** and npm:

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. English is at `/`; Simplified Chinese is at `/zh-cn/`. The language switch keeps the equivalent page. Theme preference is shared between the marketing site and documentation.

Before publishing:

```sh
npm run build
npm run check
npm run verify
npm run preview
```

Build verifies pinned source checksums, imports reference pages, prepares assets, creates the static pages and Pagefind index, then generates social images and page-specific CSP hashes. It does not download documentation or fonts. `check` runs Astro diagnostics and contract tests against the completed build. `verify` checks internal links and anchors, language counterparts, canonical URLs, social metadata and dimensions, installation-script byte equality, project order, and size budgets. Its report is written to `.artifacts/verification.json`.

Browser acceptance covers desktop and mobile layouts, both themes, language and project navigation, search, installation tabs/copy feedback, star harp playback, chime export and browser console errors. Automated output checks do not prove production crawler behavior or native device behavior.

## Deploy to Cloudflare Pages

The site now needs a build step; **do not continue publishing the repository root**.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | `22` (at least 22.23.4) |

Deploy the complete `dist` directory. `public/_headers` and `public/_redirects` are copied into it. `/docs/` is a real documentation route. `/github` and `/releases` retain their existing Caelis destinations. The root installer files are copied without modifications; `/install.sh`, `/install.ps1`, `/#cli`, `/#demo-video`, and the retained Core demo/poster URLs remain available. `404.html` prevents unknown routes from becoming a homepage fallback.

Keep `public/theme.js` synchronous in the head to avoid a theme flash. CSP is written into each HTML head with hashes for generated inline content; Pagefind's WebAssembly allowance applies only to documentation routes. Do not add an incompatible second CSP in the hosting dashboard. The Cloudflare header file adds frame protection and cache policies; local Astro preview does not emulate Cloudflare headers or redirects.

### Caelis Bot downloads

`/download/caelis-bot/` reads the public R2 `latest.json`, validates its stable version and Apple Silicon filename, checks that the package is available, then redirects to the DMG. `?asset=checksum` resolves its SHA-256 file. Responses are not cached because the current download may change. Network, manifest or package failures fall back to GitHub's latest release page. The resolver uses public HTTPS reads and needs no credentials or R2 binding.

The Git-connected Pages deployment must include the root `functions/` directory alongside the `dist` build output. `public/_routes.json` restricts function execution to the download route and retired product paths; other requests stay static. For direct CLI deployments, run Wrangler from the repository root so it discovers `functions/`. Dashboard drag-and-drop of `dist` alone does not deploy this function.

`npm run preview` previews static pages only. To exercise download redirects locally, run `npx wrangler pages dev dist` from the repository root after building. Verify both download URLs return a `302` to the current R2 package/checksum and that a normal page still returns HTML. `npm run check` also covers release rollover, malformed manifests, missing assets and the GitHub fallback without network access. After deployment, verify these redirects on the production domain.

After deployment, check the homepage, both installers' content types, `/docs/`, a deep documentation link, and a missing URL. Fetch page HTML as a crawler to verify absolute `og:image` and `twitter:image` URLs, then verify those images return 200. External X/Twitter and other social crawlers can cache an older card until they re-fetch the page.

## Content and documentation

```text
src/data/projects.json        Ordered project catalog and bilingual product copy
src/components/              Marketing pages, shared components, docs overrides
src/content/docs/docs/       English guides and generated references
src/content/docs/zh-cn/docs/  Chinese guides and generated references
src/styles/                  Shared tokens, typography, marketing and docs styles
content-sources/manifest.json Public source revisions and SHA-256 checksums
content-sources/snapshots/    Reviewed upstream sources for offline builds
scripts/                     Source import, asset preparation, social cards, checks
icon.svg / wordmark.svg      Lightweight vector brand resources
public/                      Hosting config, robots.txt, theme bootstrap
install.sh / install.ps1     Existing standalone Caelis installers
assets/video/                Recorded TUI demo and poster
tools/                      Existing offline video-generation tools
```

Core guides are written for the website. Longer reference pages are imported deterministically from committed snapshots and carry their source revision. Chinese reference pages explicitly identify untranslated English material; they do not silently claim to be translations. Imported relative links resolve either to another imported page or to a fixed upstream GitHub revision.

When documentation or product behavior needs an update (not for every new release):

1. Select a public release or exact public commit. Update that project's entries in `content-sources/manifest.json`, then its version/source reference in `src/data/projects.json` and the affected core guide frontmatter and examples.
2. With the GitHub CLI installed and authorized for public reads, run `npm run docs:sync -- --repo=caelis --repo=caelis-bot` for those two projects (omit the selectors to refresh all accessible sources). The command fetches every source successfully before replacing snapshots and recording new checksums. It never reads sibling working trees.
3. Review the snapshot diff and update both languages' guides. Do not manually edit pages marked `generated: true`; `npm run build` regenerates them from `scripts/import-references.mjs`.
4. Run `npm run build`, `npm run check`, and `npm run verify`; inspect the changed guides and social cards in the browser.

`npm run docs:check` is an offline integrity check. Catalog, manifest and frontmatter versions describe the reviewed source snapshots only; they are not a live release catalog. Keep version numbers where they define migration behavior, protocol compatibility or historical release notes. The SDK example checkout retains its reviewed commit independently of the `@latest` module installation command.

## Brand and social images

Navigation uses an inline geometric SVG mark and live text; it does not request a bitmap logo. The favicon, Apple touch icon, light/dark branding page, and downloadable wordmark share the same identity. `/brand/` documents usage.

Every indexable page gets a **1200 × 630 OG image** and a **1200 × 600 Twitter large-image card**. Satori and resvg render them during build using the committed, licensed Noto Sans SC subset. Filenames include content hashes. `dist/social/manifest.json` maps page URLs to their images. Social images are metadata assets and are not loaded as homepage content.

If a new title includes an unsupported character, the build fails with the missing characters instead of publishing missing glyphs. Download the official font listed in `assets/fonts/source.json`, then explicitly regenerate the subset:

```sh
uv run --with fonttools --with brotli python scripts/update-social-font.py /absolute/path/to/NotoSansSC.ttf
npm run build
```

Commit the changed subset, character list, and provenance file together. Python and the full source font are not needed for normal builds. Font licensing is in `assets/fonts/OFL.txt`. The Caelis Bot logo is the transparent artwork supplied by the project owner, preserved in `assets/bot/` with lightweight WebP derivatives generated at build time. The upstream notices are distributed alongside the artwork.

## Motion and media

Bot marketing has one source: [ohmybot.si](https://ohmybot.si/). Labs keeps a concise showcase and its technical guides/download resolver. The locale-specific `/projects/caelis-bot/` routes permanently redirect to the dedicated site. Labs contains no Bot film, poster, captions, film generator or duplicate marketing component.

Retired Caelis App and Memory content, document snapshots and generated pages have been removed. Cloudflare Pages middleware returns a localized, noindex HTTP 410 for their old project/document paths, while active routes continue unchanged. `_routes.json` scopes that middleware to retired paths and the existing download route. Static Astro preview does not emulate Pages Functions; route behavior is covered by the middleware tests. Clean builds regenerate search, social images and sitemap without retired entries.

Desktop World ships a native runtime and matching skill for macOS, Windows and Linux X11. Selected source ports from trycua/cua retain upstream attribution.

The homepage and Caelis project page share an interactive sky instrument at the original `#demo-video` anchor. On the homepage the sky fades into a companion scene. It turns the melody into a locally synthesized chime visitors can preview and save as a mono 24 kHz WAV file. Visitors can change the constellation and timbre, tap or glide across seven stars, play with the 1–7 keys and replay the last twelve notes. Synthesis starts only on user input. All notes stay in page memory. The web example uses no microphone, model connection, native Bot instance or remote API.

The original video URLs remain available for existing links. The 31.625-second demo shows the Caelis v0.94.0 macOS arm64 release (`e14680c`) running in an isolated 128 × 38 tmux terminal. A local provider supplied scripted replies and tool calls for the participant handoff. The demo used no live model or personal session. The renderer replays timed ANSI row changes from `tools/recordings/session.json` at 2560 × 1440 and 24 fps. To regenerate the MP4 and PNG poster:

```sh
python -m pip install -r tools/demo-requirements.txt
python tools/generate-demo.py
```

The default font is Menlo on macOS. To use a different monospaced font, provide `--font /absolute/path/to/a/monospace.ttf`. Do not replace reviewed captures with a local Store export.

The existing native Windows installer test remains separate: `powershell -NoProfile -File tests/install-windows.ps1`. Website changes do not alter the installer implementation.

## Reviewed content baseline

The 2026-12-13 refresh uses Caelis v0.94.0, Caelis Bot v0.33.0, ACP Go SDK v1.12.1 and Desktop World v0.7.2. See the manifest for the exact source commits and checksums. Bot installation instructions are now maintained in both languages using the platform sections of the public release guide. Keep the existing verification URLs when updating them.

The site deploys through Cloudflare Pages. Check the live branch settings before publishing changes.
