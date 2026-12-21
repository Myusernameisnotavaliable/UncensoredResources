# UncensoredResources

Short, honest guides to free tools that are worth your time. Static HTML, CSS and JavaScript — no build step, no framework, no tracking, no cookies.

## The guides

| Guide | Page | What it covers |
| --- | --- | --- |
| 01 | `gpt-in-codex.html` | Connect the **Codex** app to an **OmniAI** API key to get **GPT 6.1 Sol** and a thinking-level slider. Mac, Windows, Linux. |
| 02 | `free-milk.html` | **FreeMilk** — the free coding agent: what it's for, how the daily allowance works, where to download it. Uses the app's real herd artwork in a soft cloud card. |
| 03 | `runcomputer.html` | **Runcomputer** — 75 models behind one OpenAI-compatible key: sign up, call the API, what's free, what's cheap. |
| 04 | `openbot.html` | **OpenBot** — a team of named AI agents on your computer, driving the plans you already pay for. Free for personal use. |
| 05 | `12zx.html` | **GPT 6.3 Astra via 12ZX** — a third-party relay for Codex, with the exact setup block per system and the caveats that come with it. |

## Structure

```
404.html            shown for any missing URL
index.html          home: hero + one card per guide
gpt-in-codex.html  guide 01
free-milk.html      guide 02
runcomputer.html    guide 03
openbot.html        guide 04
12zx.html           guide 05
styles.css          all styling, shared by every page
app.js              shared behaviour, loaded by every page
assets/             the real FreeMilk app icon
assets/logo.svg     the site mark: a redaction block with a slash through it
assets/models/      provider marks (Z.ai, DeepSeek, OpenAI, Anthropic, Moonshot)
assets/vendors/     more provider marks for Guides 03 and 04
assets/agents/      agent marks for Guide 04 (Cursor, Cline, OpenCode, Ollama, LM Studio, Mercury)
assets/freemilk/    FreeMilk's herd artwork
assets/openbot.svg  OpenBot's own icon
assets/runcomputer.svg  Runcomputer's own logo
assets/12zx.webp    12ZX's own wordmark (white card, so it reads in both themes)
```

`index.html` is the only entry point visitors need; the other pages are linked from the cards.

## What the site does

- **OS switcher** (guides 01 and 05): Mac / Windows / Linux shows only the commands for your system, and rewrites `Cmd` → `Ctrl` and the home-folder path.
- **Fill-in box** for username and API key, injected into every code block live. Nothing leaves the tab — no network calls, no storage of those values.
- **Copy buttons** on every command.
- **Redaction bars** on the headlines, lifted on load.
- **Light and dark theme**, following the system by default with a manual toggle (choice kept in `localStorage`). A tiny inline script in `<head>` applies the saved theme before first paint, so there is no white flash, and the page keeps following the system until you choose.
- **Site mark** — a redaction block crossed by a slash, used in the header and as the favicon. `assets/logo.svg` is the editable source.
- **Guide 02's herd card**: FreeMilk's official herd artwork (a Holstein, bison, Angus and Jersey) on a soft white cloud wash, inside the normal site design.
- **Model list** on Guide 02: the five models in FreeMilk's picker, each beside its maker's mark. Logos come from the open-source LobeHub icon set and are applied as CSS masks, so they take the current text colour and follow the theme.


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

## Adding a guide

1. Create the page (copy `free-milk.html` as a starting point) and change its title, description and content.
2. Add a card for it in `index.html` inside `.guides`.
3. Add cross-links in the `.nextguide` blocks so guides chain to each other.
4. Check it at phone width — long lines in `<pre>` are scrollable, but paragraphs must not overflow.

## Licence

MIT — see [LICENSE](LICENSE). The FreeMilk app icon belongs to its authors and is used here to illustrate Guide 02.
