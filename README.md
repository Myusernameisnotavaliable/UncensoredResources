# UncensoredResources

Short, honest guides to free tools that are worth your time. Static HTML, CSS and JavaScript — no build step, no framework, no tracking, no cookies.

## The guides

| Guide | Page | What it covers |
| --- | --- | --- |
| 01 | `gpt-in-codex.html` | **LOCKED** — OmniAI is unreliable, so the guide body is hidden behind a paused notice. See "Locking a guide" below. |
| 02 | `free-milk.html` | **FreeMilk** — the free coding agent: what it's for, how the daily allowance works, where to download it. Uses the app's real herd artwork in a soft cloud card. |
| 03 | `runcomputer.html` | **Runcomputer** — 75 models behind one OpenAI-compatible key: sign up, call the API, what's free, what's cheap. |
| 04 | `openbot.html` | **OpenBot** — a team of named AI agents on your computer, driving the plans you already pay for. Free for personal use. |
| 05 | `12zx.html` | **GPT 6.3 Astra via 12ZX** — a third-party relay for Codex, with the exact setup block per system and the caveats that come with it. |
| 06 | `xingchi.html` | **Opus 5.5 in Claude Code via xingchi** — macOS, key kept in the terminal only, with the model-list check and the error table. |

## Structure

```
404.html            shown for any missing URL
index.html          home: hero + one card per guide
gpt-in-codex.html  guide 01
free-milk.html      guide 02
runcomputer.html    guide 03
openbot.html        guide 04
12zx.html           guide 05
xingchi.html        guide 06
terms.html          terms and disclaimer, linked from every footer
styles.css          all styling, shared by every page
app.js              shared behaviour, loaded by every page
_headers            security headers, applied by Cloudflare Pages
assets/             the real FreeMilk app icon
assets/logo.svg     the site mark: a redaction block with a slash through it
assets/models/      provider marks (Z.ai, DeepSeek, OpenAI, Anthropic, Moonshot)
assets/vendors/     more provider marks for Guides 03 and 04
assets/agents/      agent marks for Guide 04 (Cursor, Cline, OpenCode, Ollama, LM Studio, Mercury)
assets/freemilk/    FreeMilk's herd artwork
assets/openbot.svg  OpenBot's own icon
assets/runcomputer.svg  Runcomputer's own logo
assets/12zx.webp    12ZX's own wordmark (white card, so it reads in both themes)
assets/omniai.svg   OmniAI's panel mark (Guide 01)
assets/xingchi.svg  xingchi's panel mark (Guide 06)
assets/logo-512.png raster copy of the site mark
assets/reddit-banner*.png  community banners, 1920x384 and 1600x480
theme.js            applies the saved theme before first paint
```

`index.html` is the only entry point visitors need; the other pages are linked from the cards.

## What the site does

- **OS switcher** (guides 01 and 05): Mac / Windows / Linux shows only the commands for your system, and rewrites `Cmd` → `Ctrl` and the home-folder path.
- **Fill-in box** for username and API key, injected into every code block live. Nothing leaves the tab — no network calls, no storage of those values.
- **Copy buttons** on every command.
- **Redaction bars** on the headlines, lifted on load.
- **Light and dark theme**, following the system by default with a manual toggle (choice kept in `localStorage`). A tiny inline script in `<head>` applies the saved theme before first paint, so there is no white flash, and the page keeps following the system until you choose.
- **TOS notice** — a liquid-glass card over the page on first visit, remembered in `localStorage` under `ur-terms-ok` (bump `TERMS_VERSION` in `app.js` to ask again). "Read the full terms" fetches `terms.html` and expands the text inside the same card — nobody has to accept to read. Built by script, so a visitor with JavaScript off is not blocked, and the terms page itself never shows it.
- **Site mark** — a redaction block crossed by a slash, used in the header and as the favicon. `assets/logo.svg` is the editable source.
- **First-visit splash** on the home page — a real iPhone frame with the provider marks
  flipping through its screen full-bleed, one after another, then the line "The best
  free AI tools", then the page. Reference: the intro clip in `assets/` and Open UI 096.
  The frame is `assets/iphone-frame.png` (1432 × 2902, iPhone 12 Pro Max in silver) from
  ScreenFramer under the MIT licence — see `assets/iphone-frame.LICENSE.txt`; the screen
  area is the image's transparent region, so the picture sits on top of the screen.
  Shown once per browser, like the terms notice: remembered in `localStorage` under
  `ur-splash-seen` (bump `VERSION` in the splash block of `app.js` to ask again), and
  skipped on reduced motion, with a hash in the URL, or with JavaScript off. The marks
  are the colour SVGs in `assets/vendors/`, from the repo, not fetched.
- **Guide 02's herd card**: FreeMilk's official herd artwork (a Holstein, bison, Angus and Jersey) on a soft white cloud wash, inside the normal site design.
- **Model list** on Guide 02: the five models in FreeMilk's picker, each beside its maker's mark. Logos come from the open-source LobeHub icon set and are applied as CSS masks, so they take the current text colour and follow the theme.


## Shipping it safely

This is a static site: no server, no database, no logins, so most of a security
checklist is a non-applicable question. What does apply is kept here so it stays true.

- **Secrets.** There are none, and there is nowhere to put one: the site has no
  server-side code. API keys are typed by the reader into their own terminal
  (guides 05 and 06) or into a field that never leaves the tab (guide 01).
  `.gitignore` refuses `.env`, `.env.*` (except `.env.example`), `*.pem` and `*.p12`.
  If a key ever lands in a page or a commit, replace the key — deleting the line is not enough.
- **HTTPS.** Cloudflare Pages serves HTTPS and redirects HTTP by default; the CSP
  carries `upgrade-insecure-requests` as a second belt.
- **Headers** live in `_headers`, applied to every path:
  HSTS (one year, subdomains), `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `X-Frame-Options: DENY`, a `Permissions-Policy` that switches
  off the device APIs this site never uses, and a CSP with
  `frame-ancestors 'none'`, `form-action 'none'` and `object-src 'none'`.
- **The CSP has no `'unsafe-inline'` for scripts.** That is why the theme bootstrap
  is `theme.js` and not an inline `&lt;script&gt;` — inline styles are still allowed,
  because the pages use `style` attributes for the logo masks and redaction delays.
- **Nothing to audit.** No `package.json`, no dependencies, no build step. Nothing
  third-party runs on the page; the only outside requests are Google Fonts.
- **Accounts.** Two-factor belongs on the GitHub account and the Cloudflare account;
  both are outside this repository and cannot be set from it.
- **Backups.** The repository is the backup. `git restore` is only for discarding
  uncommitted work, so treat a clone on another machine as the real safety net.
- **Errors.** Nothing renders a stack trace: pages are static, and `app.js` wraps
  `localStorage` in `try/catch` so private browsing cannot break the theme.
- **Personal data.** None collected — no analytics, no cookies, no forms.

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

- All copy lives in the HTML. Design tokens are the CSS custom properties at the top of `styles.css` (`--bg`, `--ink`, `--acc`, …). Change those and the whole site follows, in both themes.
- Commands for a single system are wrapped in `class="o mac"`, `o win` or `o linux`; anything unwrapped shows on all three.
- Dynamic bits inside a code block: `<span class="pfx">` (home path), `<span class="u">` (username), `<span class="k">` (key), `<span class="mod">` (Cmd/Ctrl).

## Locking a guide

Guide 01 ships locked: `gpt-in-codex.html` has a paused notice in front of the real
content, which sits inside `<div id="guide-content" hidden>`.

To lock another guide, copy that pattern: `hidden` on the wrapper, a notice section
before it, `is-locked` on `<body>`, and a `<meta name="robots" content="noindex">`
while it is down. On the home card, add `is-locked` to the `.gcard` and a `.glock`
badge inside the thumbnail.

To unlock, do the reverse: drop `hidden` from the wrapper, delete the notice section,
remove `is-locked` from `<body>`, and restore the card. Nothing is ever deleted, so
unlocking is a few edits rather than a rewrite.

## Adding a guide

1. Create the page (copy `free-milk.html` as a starting point) and change its title, description and content.
2. Add a card for it in `index.html` inside `.guides`.
3. Add cross-links in the `.nextguide` blocks so guides chain to each other.
4. Check it at phone width — long lines in `<pre>` are scrollable, but paragraphs must not overflow.

## Licence

MIT — see [LICENSE](LICENSE). The FreeMilk app icon belongs to its authors and is used here to illustrate Guide 02.
