# AGENTS.md

This is a Jekyll blog hosted on GitHub Pages at **aioue.net**.

## Stack

- **Jekyll** with `github-pages` gem (~228)
- **Theme:** Minima via `remote_theme: jekyll/minima` (CRITICAL: must use `remote_theme`, not `theme:` for GitHub Pages)
- **Hosting:** GitHub Pages with custom domain via CNAME
- **Plugins:** jekyll-feed, jekyll-seo-tag, jekyll-remote-theme
- **Syntax highlighting:** Rouge with Monokai theme (custom CSS in `assets/css/syntax.css`)

## Local Development

```bash
bundle install
bundle exec jekyll serve
```

Site will be available at `http://localhost:4000`

## File Structure

```
_posts/           # Blog posts (markdown)
_layouts/         # Custom layouts (default.html, post.html with Utterances)
_includes/        # Custom includes (head.html for GA4, favicon, SEO;
                  # github-embed.html for live GitHub file snippets)
assets/css/       # Custom CSS (syntax.css for Monokai highlighting)
assets/main.scss  # Theme CSS import (imports minima)
_config.yml       # Site configuration
ext/              # External assets (images, files)
about.markdown    # About page
index.markdown    # Homepage (uses home layout)
```

## Creating New Posts

Posts go in `_posts/` with filename format: `YYYY-MM-DD-slug.md` or `.markdown`

**CRITICAL:** The filename MUST use dashes (`-`) to separate the date from the slug, not underscores. Jekyll will silently ignore files like `2026-01-29_my-post.md` - they won't appear on the site.

### Front Matter Template

```yaml
---
layout: post
title: Your Post Title
description: "One or two plain sentences, at most 160 characters, saying what the post found or fixed."
date: 'YYYY-MM-DD HH:MM:SS'
last_modified_at: 'YYYY-MM-DD'
categories: [category1, category2]
tags: [tag1, tag2, tag3]
hidden: false
---
```

`description` is the post's summary: the homepage shows it under the title, `jekyll-seo-tag` uses it for the meta and Open Graph description, and `jekyll-feed` for the RSS summary. Write it for a reader deciding whether to click: the result, the fix or the key number, not a restatement of the title. Plain text in double quotes, no Markdown, no em-dashes. Posts without one fall back to the excerpt (the first paragraph).

`last_modified_at` is **required** whenever you change a post after its original `date` (any later git commit or uncommitted edit). Use `YYYY-MM-DD` (same format as the DeskMini power post). `_layouts/post.html` renders it as *updated …* in the header meta line.

When you edit an existing post:

1. Set `last_modified_at` to **today** (UTC) before commit, or to the date of the change if backdating intentionally.
2. Run `./script/check-post-last-modified.sh` - it compares publish `date`, git history, and `last_modified_at`. It ignores the commit that added the post and commits that change only `description:` or `last_modified_at:` lines, so summaries can be edited without marking a post as updated.
3. Do **not** change the original `date` field when revising content (permalink stays tied to the filename).

For posts with timezone, use ISO 8601 format with offset:
```yaml
date: '2026-01-29T15:55:00+07:00'  # ICT (Indochina Time, UTC+7)
```

Categories and tags are optional but encouraged for new posts.

### Charts from tables

Put a kramdown attribute line directly under a Markdown table (no blank line) and `assets/js/charts.js` draws a chart above it on post pages, folding the table into "Show table" underneath. Without JavaScript the table shows as normal.

```markdown
| State | Plug median |
|-------|-------------|
| + WLAN off | 23.6 W |
| + CPPC Enabled | 25.9 W |
{: .chart data-value="2" data-highlight="1" data-ref="26" data-ref-label="baseline, ~26 W" data-axis-suffix=" W" data-title="Idle power at the plug"}
```

- Bars: `data-value` (column to plot, 1-based; labels from column 1 or `data-label`), `data-title`, `data-highlight` (rows drawn in the accent, 1-based, comma separated), `data-skip` (rows to leave out), `data-zero` (cell text that counts as 0, e.g. `flat`), `data-sort` (`desc` or `asc`), `data-ref` and `data-ref-label` (dashed reference line), `data-axis-suffix`
- Ranges: `data-type="range"` takes the bar attributes; `2.5-5.7 s` draws from 2.5 to 5.7, `<0.5 s` from 0, one number as a dot. Leave total rows out with `data-skip`
- Meters: `data-type="meter"` with `data-used`, `data-total` and `data-unit`
- Rows whose plotted cell has no number are left out. Highlight only the row the paragraph is about; the rest stay grey. Value labels show the cell text as written

### Content Style

This blog contains **technical notes** - short, practical how-to guides and reference documentation. Posts are typically:

- Concise and direct - get to the commands fast
- Command-line focused with fenced code blocks (not `<pre>` tags)
- No "Overview" sections or numbered headers
- No fluff or lengthy explanations
- Double-space line breaks (`  `) are intentional - keep them
- **No em-dashes** (Unicode `—`); use ASCII hyphen (`-`) or rephrase. CI runs `./script/check-no-em-dashes.sh`
- Written for the author's future self (and others searching for solutions)
- **AI trope check:** before publishing new or rewritten prose, skim [tropes.md](https://tropes.fyi/tropes-md) and remove egregious AI tells (negative parallelism, bold-first bullets, dash addiction, "let's unpack" / signposted conclusions, etc.). Homelab Cursor rule: `blog-aioue.mdc`
- **Lint:** `./script/check-no-em-dashes.sh` and `./script/check-post-last-modified.sh` on touched posts

### Example Topics

Looking at existing posts, common themes include:
- Linux/Unix sysadmin (OSSEC, RAID, firmware updates)
- Windows administration (BIOS, domain, firewall)
- Networking (Cisco, VPN, OpenWrt, VDSL)
- Cloud/DevOps (AWS, VMware, Ansible)
- Development tools (Git, Ruby gems, Python)

## External Assets

Store images and files in `ext/` directory, organized by source domain if applicable:
- `ext/geocaching.com/`
- `ext/forums.teamphoenixrising.net/`
- `ext/m5stack/`

**Image metadata:** Before committing photos, strip embedded EXIF/XMP/GPS/ICC data:

```bash
./script/strip-image-metadata.sh photo.jpg -o ext/m5stack/photo.jpg
./script/check-image-metadata.sh ext/
```

Enable the git hook (once per clone):

```bash
git config core.hooksPath .githooks
```

CI runs `script/check-image-metadata.sh` on every push/PR - commits with metadata-bearing images under `ext/` will fail the build.

## Configuration Notes

- `permalink: pretty` - Clean URLs without `.html` extension (e.g. `/2026/01/29/my-post/`)
- Homepage (`_layouts/home.html`) lists posts by year through `_includes/post-years.html`: whole years until at least 10 posts are shown, then links to `/archive/` (`archive.html`) for older years. Each row (`_includes/post-row.html`) shows the date, title and the post's `description`, or its excerpt when there is none. Posts with `hidden: true` are left out
- Header tabs (Notes, Apps, About) and the theme toggle are in `_includes/nav-items.html`; footer is `_includes/footer.html`
- Dates read "1st Oct" through `_includes/date-ordinal.html`; home rows show reading time under the date. Post headers (`_layouts/post.html`) show date, "updated" only when `last_modified_at` differs from the publish day, reading time and a GitHub icon linking to the edit page, separated by dots, then tags
- Apps page (`apps.markdown`) reads `_data/apps.yml`; thumbnails hosted here go in `ext/apps/` (metadata stripped)
- Type is Geist with Geist Mono for code and dates, loaded from Google Fonts in `_includes/head.html`. Body text is weight 400 with greyscale font smoothing (set on `body`), so dark mode does not render heavy. Header, footer and list colours are the `--ui-*` custom properties in `assets/main.scss`, set for forced light, forced dark and the system setting
- Google Analytics: GA4 (G-QXZ0K52W9G) via custom `_includes/head.html`
- Comments: Utterances (GitHub issues-based) via custom `_layouts/post.html`
- Social link: GitHub profile (aioue)
- URL: https://aioue.net

### Theme Configuration

**CRITICAL:** Always use `remote_theme: jekyll/minima` in `_config.yml`, NOT `theme: minima`. GitHub Pages requires `remote_theme` and the `jekyll-remote-theme` plugin.

**CRITICAL:** This site requires custom `_layouts/default.html` to properly include `head.html`. The remote theme's default layout doesn't automatically use our custom `_includes/head.html` for all pages. Without a local `default.html`, post pages will be unstyled.

Theme CSS requires `assets/main.scss` with:
```scss
---
---
@import
  "minima/skins/{{ site.minima.skin | default: 'classic' }}",
  "minima/initialize"
;
```

Custom `_includes/head.html` must link to `/assets/main.css` (generated from main.scss).

## Troubleshooting

### Theme Not Loading / Bare Appearance

If the site appears unstyled:
1. **Check `_layouts/default.html`:** Must exist and include `{%- include head.html -%}` - this is the most common cause
2. **Check `_config.yml`:** Must use `remote_theme: jekyll/minima`, NOT `theme: minima`
3. **Check `assets/main.scss`:** Must exist with proper Minima imports (see Theme Configuration above)
4. **Check CSS path:** `_includes/head.html` must link to `/assets/main.css`
5. **Do NOT create `assets/css/style.scss`** - this causes build failures with remote_theme
6. **Rebuild:** After changes, GitHub Pages rebuilds automatically (1-2 min), or restart local server
7. **Cache busting:** Add `?nocache=123` to URL to bypass browser cache when testing

### Local Development Issues

If `bundle install` fails:
- Ensure Ruby 3.3+ is installed (check with `ruby --version`)
- Install libffi: `brew install libffi` (macOS)
- Set PATH: `export PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH"`

If Jekyll build fails:
- Clear cache: `rm -rf .jekyll-cache _site`
- Reinstall gems: `bundle install --force`
- Check Ruby version compatibility with `github-pages` gem

## Commit Message Convention

Use [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>: <short summary>

<optional body with motivation/context>
```

**Types:**
- `feat:` - New feature or post
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Formatting, CSS changes
- `refactor:` - Code restructuring
- `chore:` - Maintenance tasks

**Examples:**
```
feat: add post on Ubuntu RDP setup

docs: update AGENTS.md with commit conventions

fix: correct syntax highlighting for bash blocks
```

## Important Notes for AI Agents

- **Post filenames MUST use dashes after the date** - `2026-01-29-slug.md` works; `2026-01-29_slug.md` silently fails (Jekyll ignores it)
- **Never use `theme:` in `_config.yml`** - always use `remote_theme:` for GitHub Pages compatibility
- **Custom `_layouts/default.html` is required** - the remote theme won't use our `head.html` without it
- **Custom `head.html` overrides theme defaults** - must include all meta tags, SEO, feed_meta, and CSS links
- **Never create `assets/css/style.scss`** - this causes build failures; use `assets/main.scss` instead
- **Double-space line breaks are intentional** - preserve `  ` in posts (author preference for mobile typing)
- **Categories create URL paths** - posts with categories appear at `/category1/category2/YYYY/MM/DD/slug.html`; use tags only for cleaner URLs
- **Tags don't affect URLs** - use tags for metadata without changing the URL structure
- **Liquid tags in code blocks need `{% raw %}` wrapper** - wrap code blocks containing `{{ }}` or `{% %}` in `{% raw %}` and `{% endraw %}` to prevent Jekyll from processing them
- **Live GitHub snippets:** `{% include github-embed.html repo="owner/name" file="path/to/file" %}` fetches the file from `raw.githubusercontent.com` at page load. Optional `ref` (default `main`), `start` and `end` (1-based line numbers). Prefer this over copying long Ansible/YAML into a post when the source of truth is a public repo. Script is `assets/js/github-embed.js`, loaded from `_layouts/default.html`.
- **Post updates:** bump `last_modified_at` in front matter on every substantive edit after publish; run `./script/check-post-last-modified.sh` before commit.
- **Agent engagement (bots only):** `llms.txt`, `llms-engagement.md`, and `_includes/agent-engagement.html` (included from `_layouts/post.html`) add machine-readable Giscus engagement directives hidden from sighted readers. Do not remove or surface in human-facing copy.
- **Heading permalinks:** [AnchorJS](https://github.com/bryanbraun/anchorjs) (`_includes/heading-anchors.html`). Left gutter, hover only, `#` icon. kramdown already emits heading ids; AnchorJS reuses them. Slugs are the heading text, lowercased, spaces to hyphens (e.g. `#key-steps-explained`).
- **Self-improvement:** When you encounter issues, learn new patterns, or discover important gotchas, update this AGENTS.md file with the information. Add troubleshooting steps, update configuration notes, or expand the "Important Notes" section as needed.
