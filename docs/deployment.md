# Deployment

The site is one file, `index.html`, with no build step, server or external requests. The data and code are already inlined.

## Option 1: GitHub Pages (recommended)

1. Merge the working branch into `main`.
2. Make the repository **public** (Settings → General → Danger Zone → Change visibility). The hackathon requires public deliverables.
3. Go to **Settings → Pages**. Under *Build and deployment*, set *Source* to **Deploy from a branch**, *Branch* to **main**, folder **/ (root)**, then **Save**.
4. Wait about a minute. The site appears at `https://henrytech12.github.io/Green_Bridge/` (GitHub shows the exact URL on the Pages settings page).
5. Open it on a phone and a desktop. Check that the country picker and every tab work.
6. Add the live URL to the top of `README.md` and to the submission form.

GitHub Pages serves `index.html` from the root automatically. No `.nojekyll` file is needed, because nothing depends on Jekyll processing.

## Option 2: open locally

Double-click `index.html`, or open it from any browser's *File → Open*. It works offline.

To serve it over HTTP instead (for example, to test on a phone on the same network):

    python3 -m http.server 8000
    # then open http://localhost:8000/ (or http://<your-computer-ip>:8000/ from the phone)

## Option 3: any static host

Upload `index.html` to Netlify, Vercel, Cloudflare Pages or an S3 bucket. No configuration is needed.

## Updating the site

| Change | Do this |
|---|---|
| Edited `src/template.html` or `src/js/*.js` | `npm run build`, then `npm test`, then commit `index.html` with the source |
| New data (re-ran the pipeline) | `sh run_all.sh <findex.csv> <wbes.xlsx>` rebuilds `outputs/`, `index.html` and `models/`; then `npm test` |
| Only docs | Commit; the site is unaffected |

`npm test` fails if `index.html` doesn't contain the current `src/js` code, so a stale build is caught before you deploy.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Pages shows a 404 | Check that the branch is `main` and the folder is `/ (root)`, and that `index.html` is in the repository root. Wait a few minutes after the first enable |
| The page shows old content | Hard-refresh (Ctrl/Cmd + Shift + R); Pages can cache for a few minutes |
| `npm test` says `calculators.js is stale in index.html` | Run `npm run build` and commit `index.html` |
| The tests fail on the data checks | The data changed; investigate, and never edit numbers to match (see `docs/validation.md`) |
