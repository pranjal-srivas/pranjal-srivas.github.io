# pranjal-srivas.github.io

Source for [pranjal-srivas.github.io](https://pranjal-srivas.github.io) — a
fast, static, no-build personal academic site. Light default + dark theme,
an interactive research map, and **citation counts that update themselves
from Google Scholar**.

## Structure

- `index.html` — Home: hero + profile card, live stats, 2026 talks & posters, interactive research map
- `research.html` — Research areas (each linked to its projects/papers/presentations)
- `projects.html` — Projects & works (whole card clickable; cross-linked to papers & presentations)
- `publications.html` — Publications + 2026 talks & posters, with live per-paper citation counts
- `cv.html` — Education, experience, honors, 2026 talks & posters, CV download
- `contact.html` — Contact
- `404.html` — Styled not-found page (GitHub Pages serves it automatically)
- `data.js` — single source of truth: areas, projects, papers, presentations, metrics + cross-links
- `app.js` — renders every page from `data.js`, loads live citations, draws the research map
- `styles.css` — shared theme (light default + dark), editorial serif display + Inter
- `theme.js` — theme toggle / persistence (light is the default)
- `citations.json` — live Google Scholar metrics (auto-refreshed; see below)
- `scripts/update_citations.py` — fetches Scholar metrics, writes `citations.json`
- `.github/workflows/update-citations.yml` — weekly job that runs the script and commits
- `favicon.svg`, `assets/og-image.png`, `assets/apple-touch-icon.png` — brand assets
- `robots.txt`, `sitemap.xml`, `.nojekyll` — SEO + GitHub Pages hygiene
- `assets/pranjal_srivastava_cv.pdf` — downloadable CV
- `assets/biomath_2026_certificate.pdf` — BIOMATH 2026 certificate of participation

No build step. Open any `.html` in a browser to preview locally (citation
counts will use the baked-in fallback in `data.js` until served over http).
To add or re-link a project, paper, or presentation, edit `data.js` only —
every page and the graph update automatically.

## Auto-updating citations

Citation counts come from **Google Scholar** and refresh on their own:

1. `.github/workflows/update-citations.yml` runs every Monday (and on demand via
   *Actions → Update citations → Run workflow*).
2. It runs `scripts/update_citations.py`, which reads the Scholar profile
   (`user=CP9EmAwAAAAJ`), writes `citations.json` (total, h-index, i10-index,
   and per-paper counts), and commits it if anything changed.
3. The site fetches `citations.json` on load and renders the numbers, falling
   back to the values mirrored in `data.js` if the file is missing.

The workflow needs **Read and write permissions** for Actions
(*Settings → Actions → General → Workflow permissions*). It already sets
`permissions: contents: write`.

**Reliability:** scraping Scholar from GitHub's shared runners can occasionally
be rate-limited. For rock-solid runs, create a free [SerpApi](https://serpapi.com)
account (100 searches/month is plenty for a weekly job) and add the key as a
repository secret named `SERPAPI_API_KEY`. The script uses it automatically when
present and falls back to a direct scrape otherwise. It never overwrites
`citations.json` with empty data, so a blocked run just leaves the last good
numbers in place.

To refresh locally: `python3 scripts/update_citations.py`.

## Deploy

Already initialized as a git repo on `main`, remote
`origin → pranjal-srivas/pranjal-srivas.github.io`.

```bash
git add -A
git commit -m "Describe the change"
git push
```

On GitHub: **Settings → Pages → Build and deployment**, source
`Deploy from a branch`, branch `main` / `(root)`. The site is live at
<https://pranjal-srivas.github.io> a minute or two after each push.

To replace the CV, drop the new PDF into `assets/` as
`pranjal_srivastava_cv.pdf`, then commit and push.
