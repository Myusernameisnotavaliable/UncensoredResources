# UncencoredResources — Guide 01

A single-page, dependency-free setup guide: connect the **Codex** app to an **OmniAI** API key to get **GPT 6.3 Astra** and a thinking-level slider. Works on Mac, Windows and Linux.

Everything lives in `index.html` — markup, styles and script. No build step, no framework, no tracking, no cookies.

## What the page does

- **OS switcher** (Mac / Windows / Linux) shows only the commands for your system, and rewrites `Cmd` → `Ctrl` and the home-folder path.
- **Fill-in box** for your username and API key; both are injected into every code block live. Nothing leaves the tab — no network calls, no storage of those values.
- **Copy buttons** on every command.
- **Redaction bars** on the headline, lifted on load.
- **Light and dark theme**, following the system by default with a manual toggle (choice kept in `localStorage`).

## Run it locally

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser.

## Deploy to Cloudflare Pages (pages.dev)

Pick one route.

### A. Git integration — auto-deploys on every push

1. Push this repository to GitHub.
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Pick the repository, then set:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/`
4. **Save and deploy.** You get `https://<project-name>.pages.dev`, and every push to the default branch redeploys.

### B. Direct upload with Wrangler

```sh
npx wrangler pages deploy
```

That reads `wrangler.toml` (project `uncensoredresources`, output `.`), so no flags are needed; `.assetsignore` keeps the repo files off the site. First run opens a browser to sign in to Cloudflare. To use a custom domain, add it under the project's **Custom domains** tab.

## Editing

- All copy is in `index.html`; the design tokens are the CSS custom properties at the top of the `<style>` block (`--bg`, `--ink`, `--acc`, …). Change those and the whole page follows, in both themes.
- Commands for a single system are wrapped in `class="o mac"`, `o win` or `o linux`; anything unwrapped shows on all three.
- Dynamic bits inside a code block: `<span class="pfx">` (home path), `<span class="u">` (username), `<span class="k">` (key), `<span class="mod">` (Cmd/Ctrl).

## Licence

MIT — see [LICENSE](LICENSE).
