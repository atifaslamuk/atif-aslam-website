# Atif Aslam: personal website

Founder of Keyreckon, creator of FDASH Terminal and independent trader.

Live at https://atifaslamuk.github.io/atif-aslam-website/

**Version:** 1.1.1

## What is in this folder

| File | Purpose |
|---|---|
| `index.html` | The whole website: 4 pages, styles, fonts and scripts in one file |
| `img/` | Product screenshots for the Keyreckon and FDASH galleries (WebP, loaded only when needed) |
| `og.png` | Preview image shown when the link is shared (1200 × 630) |
| `robots.txt` | Lets search engines index the site |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |
| `VERSION` | Current version number |
| `CHANGELOG.md` | What changed in each version |

The site has no build step and no dependencies. It makes no requests to other websites.

## Pages

- `#home`: introduction, with live views of Keyreckon and FDASH Terminal
- `#keyreckon`: Bitcoin address checker and cost-of-moving estimator
- `#fdash`: moving-average strategy lab, parameter heatmap and luck test
- `#experience`: roles, skills and a blockchain demo of the career history

## Publish

**GitHub Pages:** push this repository to GitHub, then go to Settings > Pages and set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.

**Netlify:** drag this folder onto https://app.netlify.com/drop.

## Contact links

They are set in `index.html`, in `const CONTACT={LinkedIn:"...",Email:"..."};`, and appear in the footer.

## Releasing a new version

1. Update `VERSION` and the `version` meta tag in `index.html`.
2. Add an entry to `CHANGELOG.md`.
3. Commit, then tag it: `git tag -a v1.1.0 -m "Version 1.1.0"`.
