# pranjal-srivas.github.io

Source for [pranjal-srivas.github.io](https://pranjal-srivas.github.io): a fast,
static personal academic site with no build step. Light by default with a dark
theme, a generated hero figure, an interactive research map, and citation counts
that refresh from Google Scholar.

## How it is put together

Content lives in one file. `data.js` holds every area, project, paper,
presentation, and CV entry; `app.js` renders the pages from it. To add or change
something, edit `data.js` and nothing else.

| File | Role |
| --- | --- |
| `index.html` | Home: hero and figure, latest papers, current research, background |
| `research.html` | The research map, then every project, filterable by research area |
| `publications.html` | Papers (with DOI, citation count, BibTeX copy), then talks and posters |
| `cv.html` | Web CV built from `data.js`; points to Publications instead of repeating it |
| `404.html` | Not-found page (GitHub Pages serves it automatically) |
| `projects.html`, `contact.html` | Redirects for old links: to `research.html`, and to the contact details in the footer |
| `data.js` | Single source of truth for all content |
| `app.js` | Renderers, hero figure, research map, filters, BibTeX copy, citations |
| `styles.css` | All styling: tokens, layout, components, print, dark theme |
| `theme.js` | Runs in `<head>`: applies the saved theme before first paint |
| `citations.json` | Google Scholar metrics, written by the update script |
| `scripts/update_citations.py` | Fetches Scholar metrics into `citations.json` |
| `.github/workflows/update-citations.yml` | Weekly job that runs the script and commits |
| `assets/` | CV PDF, link-preview image (`og.svg` is its source), icons, certificate |
| `favicon.svg`, `favicon.ico`, `robots.txt`, `sitemap.xml`, `.nojekyll` | Site hygiene |

Each piece of information has one home. Projects live on the research page,
papers and talks on the publications page, and contact details in the footer of
every page (the Contact link in the navigation jumps there). The home page only
previews the newest papers and the featured projects, and the CV page links to
publications rather than listing them again. When it is printed, the CV page does
include the full publication and talk lists, so a paper copy is complete.

The five pages (`index`, `research`, `publications`, `cv`, `404`) share the same
header and footer markup. If you change the navigation, change it in all five.

To preview locally, run `python3 -m http.server` in this folder and open
<http://localhost:8000>. Opening the files straight from disk also works, except
that citation counts then come from the fallback values in `data.js`.

## Editing `data.js`

**Projects**

- `status` is `"active"` or `"past"`. Past projects show their `years`.
- `stage` ("In development", "Manuscript in review", ...) marks work that is not
  public yet and shows as a gold badge. Write those summaries at the level of the
  question and the approach: no results, no numbers, no target venues.
- `featured: true` puts an active project under *Current research* on the home
  page, numbered in array order. Every project, featured or not, is on the
  research page.
- `areas[0]` is the primary area. It sets the card's accent hue and icon.
- `short` is the compact title used in the research map.
- `with` is an optional credit line for a lab or collaborators.

**Papers**

- `type` is `"journal"`, `"accepted"`, or `"preprint"`, which decides the group a
  paper appears in.
- `date` (`"YYYY-MM"`) is used only for ordering. The three newest papers appear
  under *New papers* on the home page.
- `authors` is a list in the form `"Surname Initials"`. BibTeX is generated from
  the same fields the page shows.
- Add the paper's id to its project's `papers` list so the two link to each other.
- Add a line to `TITLE_TO_ID` in `scripts/update_citations.py` so its citation
  count is picked up.

**Presentations** are an archive. They appear on the publications page and the CV,
and are never featured on the home page. Set `role: "Co-author"` when you did not
present.

**Research areas** each need three things: an `icon` (a key of `GLYPH` in
`app.js`), a `short` label, and an accent hue `--c-<id>` in `styles.css` (one
value for light, one for dark). An area's `blurb` appears on the research page when
a visitor filters by that area, and `research.html#area-<id>` links straight to
that filtered view.

**Portrait.** Set `profile.photo` to an image path (square, 600px or larger) and
the About section on the home page shows it in place of the monogram.

**CV.** Education, experience, service, honors, and skills live under `cv`. On
screen, the CV page summarizes publications and talks and links to the
publications page; the full lists come from the main lists and appear only when the
page is printed. To replace the downloadable PDF, save the new one as
`assets/pranjal_srivastava_cv.pdf`.

## Citation counts

1. `.github/workflows/update-citations.yml` runs every Monday, or on demand from
   *Actions → Update citations → Run workflow*.
2. It runs `scripts/update_citations.py`, which reads the Scholar profile
   (`user=CP9EmAwAAAAJ`) and writes `citations.json` with the total, h-index,
   i10-index, and per-paper counts. It commits only when something changed.
3. The pages fetch `citations.json` on load and fall back to the `metrics` block
   in `data.js` if it is missing.

The workflow only exists on GitHub if the `.github` folder is in the repository.
Uploading through the GitHub web page can skip hidden folders, so check that
`.github/workflows/update-citations.yml` is there. It also needs **Read and write
permissions** under *Settings → Actions → General → Workflow permissions*.

Google Scholar sometimes answers scripts with a captcha, from GitHub's runners
and from home networks alike. The script never overwrites `citations.json` with
empty data, so a blocked run leaves the last good numbers in place. For reliable
runs, add a free [SerpApi](https://serpapi.com) key as a repository secret named
`SERPAPI_API_KEY`; the script uses it automatically.

To refresh by hand: `python3 scripts/update_citations.py`.

If that run is blocked too, open the
[profile](https://scholar.google.com/citations?user=CP9EmAwAAAAJ&hl=en&pagesize=100)
in your browser, save the page (any format), and point the script at the file:

```bash
python3 scripts/update_citations.py --from-html ~/Downloads/<saved page>
```

Then copy the new numbers into the `metrics` block of `data.js`, which is the
fallback the pages use when `citations.json` cannot be loaded.

## Deploy

GitHub Pages serves the `main` branch from the repository root
(*Settings → Pages → Deploy from a branch*). The site is live a minute or two
after the files change, whether they arrive by `git push` or by upload.

Stylesheet and script links carry a version (`styles.css?v=20261216c`). Bump it in
the HTML files when you change `styles.css`, `app.js`, `data.js`, or `theme.js`,
so returning visitors do not get a stale cached copy.
