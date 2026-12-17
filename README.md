# Atif Aslam: personal website

Founder of Keyreckon, creator of FDASH Terminal and independent trader.

**Version:** 1.0.0

## What is in this folder

| File | Purpose |
|---|---|
| `index.html` | The whole website: 5 pages, styles, fonts and scripts in one file |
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
- `#trading`: method and position size calculator
- `#experience`: roles, skills and a blockchain demo of the career history

## Publish

**GitHub Pages:** push this repository to GitHub, then go to Settings > Pages and set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.

**Netlify:** drag this folder onto https://app.netlify.com/drop.

## Before launch

- Add contact links: in `index.html`, fill in `const CONTACT={LinkedIn:"",Email:""};`
- Once the domain is known, change `<meta property="og:image" content="og.png">` to the full address, for example `https://example.com/og.png`.

## Releasing a new version

1. Update `VERSION` and the `version` meta tag in `index.html`.
2. Add an entry to `CHANGELOG.md`.
3. Commit, then tag it: `git tag -a v1.1.0 -m "Version 1.1.0"`.
