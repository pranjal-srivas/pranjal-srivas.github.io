# pranjal-srivas.github.io

Source for [pranjal-srivas.github.io](https://pranjal-srivas.github.io).

## Structure

- `index.html` — Home: hero, stats, 2026 poster spotlight, interactive research map
- `research.html` — Research areas (each linked to its projects/papers/posters)
- `projects.html` — Projects & works (cross-linked to papers & posters)
- `publications.html` — Publications + 2026 conference posters
- `cv.html` — Education, experience, posters, CV download
- `contact.html` — Contact
- `data.js` — single source of truth: areas, projects, papers, posters + their cross-links
- `app.js` — renders every page from `data.js` and draws the force-directed research map
- `styles.css` — shared theme (dark default + light)
- `theme.js` — theme toggle / persistence
- `assets/pranjal_srivastava_cv.pdf` — downloadable CV

No build step. Open any `.html` in a browser to preview locally. To add or
re-link a project, paper, or poster, edit `data.js` only — every page and the
graph update automatically.

## Deploy

Already initialized as a git repo on `main`. To publish:

1. Go to <https://github.com/new>. Create a public repo named exactly
   `pranjal-srivas.github.io` — no README, no .gitignore, no license.
2. From this directory:
   ```bash
   git remote add origin https://github.com/pranjal-srivas/pranjal-srivas.github.io.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment**. Source should auto-set
   to `Deploy from a branch`, branch `main` / `(root)`. Save.

Site is live at <https://pranjal-srivas.github.io> in 1–2 minutes.

## Updating

Edit a file, then:

```bash
git add <file>
git commit -m "Describe the change"
git push
```

GitHub Pages rebuilds automatically.

To replace the CV, drop the new PDF into `assets/` as `pranjal_srivastava_cv.pdf`,
then commit and push.
