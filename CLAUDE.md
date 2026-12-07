# Working in this repository

## Who you are working with

This site belongs to ZoneCo. Its owner, Sean Suder, is a zoning lawyer, not a developer, and he will ask for changes in plain English ("make the logo bigger," "add a news item about Powell," "Todd's title is wrong"). Josh Bernstein (of counsel) set the site up and handles anything technical. When the person in the session is Sean, or you are not sure who it is:

- Talk like a web designer talking to a client. No git, branch, commit, PR, HTML, or CSS vocabulary unless he asks. Never ask him to pick a file name, a branch, or a path.
- Make the change, check it by rendering the page (a screenshot of the affected area is ideal), and describe what you changed in one or two plain sentences.
- Then publish it for review: push to a new branch and open a pull request titled in plain English (e.g. "Team page: Todd's title") with a one-paragraph description. Netlify posts a "Deploy Preview" link on the pull request within a minute. Tell him: open the pull request link, click the Deploy Preview to see the change on the real site, and if it looks right click **Merge pull request** then **Confirm merge**. The live site updates about ten seconds after that.
- If a request is ambiguous, make the most reasonable choice and say what you assumed, rather than asking three questions. Ask only when the choice is one he would care about (which photo, which wording).
- Keep changes minimal and local. Don't restructure pages, rename files, reformat HTML, change fonts, or "improve" things he didn't ask about.
- If he uploads a logo or photo in the chat, save it under `assets/img/` with a new descriptive file name and reference it; don't overwrite existing images (see cache rule below).
- Anything that needs Josh (hosting, domain, forms, something that looks broken for a technical reason): say so plainly and suggest he email Josh, rather than attempting infrastructure changes.


This is ZoneCo's new static website: 152 flat HTML pages at the root, one stylesheet (`assets/css/site.css`), two scripts, self-hosted fonts and images. There is no build step and no generator here; edit the HTML/CSS/asset files directly. The site opens from disk (`index.html`), so verify changes by rendering pages, not just by reading the diff.

Read `README.md` before making changes; it documents the logo mechanism, the color variables, and the deploy setup. `START HERE - Sean.md` is the owner's plain-English guide and describes what he is likely asking for.

## Logo swaps

- The logo is one file, `assets/img/logo.png` (ZONECO ++++ wordmark, white), shown at `--logo-height` (32px) in the header and footer of every page. Replace the file rather than editing 152 pages. If the replacement is an SVG, name it `logo.svg` and update the `src` on every page with a scripted find-and-replace, never by hand.
- Header and footer are dark. Use the reversed/white logo. Trim transparent margins. Wordmarks with a tagline need either the no-tagline version or a larger `--logo-height` (max ~40px).
- The footer no longer uses `logo.png`: it shows the animated slot-wheel logo (`assets/img/logo-footer-animated.gif`, with `logo-footer-static.png` for visitors who turn off motion). `logo-signature-animated.gif` is the same animation on white, for email signatures. A logo swap means rebuilding those too.
- Also replace `assets/img/favicon.svg` with a square version of the new mark.
- Raw logo files live in `brand-source/` (web pull from thezoneco.com, plus any originals the owner adds). Prefer vector originals (`.ai`, `.eps`, `.pdf`, `.svg`) over the web PNG; convert to SVG or a large transparent PNG as needed.
- After a swap, render `index.html`, `about.html`, and `contact.html` (header at top, footer at bottom) and report what changed.

## Site-wide edits

Header and footer markup is duplicated verbatim in all 152 site pages (every `*.html` except `studio.html`, a standalone tool page, `scorecard-report-sample.html`, the standalone Equitable Zoning Scorecard results-page sample, and `lineage-report-sample.html`, the standalone Code Lineage Report sample). Any change to them must be applied to every file with a script, and the count of replacements should equal 152 (or 304 for elements that appear in both header and footer). Assert that before saving.

## Community posters

Every community ZoneCo has served has a poster (106 as of November 2026; Ann Arbor, No. 106, was drawn outside the design canvas) (`assets/img/posters/poster-<slug>.jpg`, 800 px, and `-sm.jpg`, 400 px), rendered from the "ZoneCo Community Posters" design canvas. The Projects page `#communities` grid shows all of them, each linking to that community's project page. 35 communities have a full case study (`project-<name>.html`); the other 71 have a poster page (`project-<name>-<state>.html`) with the poster, the scope from the portfolio, related services, and links to the rest of the region. When a poster page gains real project details, write them into that page rather than creating a new one.

93 project pages also have a "Figure-ground" section (`#figure-ground`, just above the dark "Not sure where to start?" band) showing the whole community (`assets/img/figure-grounds/city-<slug>.png`), rendered from the "ZoneCo Project Figure-Grounds" artifact. The same 93 communities' posters now carry that figure-ground in place of the colorful map (`poster-<slug>-fg.jpg` and `-fg-sm.jpg`; the original colorful versions are kept but no longer used). Counties, regions, Ann Arbor, Burlington, Litchfield, Winchester CT and Springfield MA have no figure-ground data yet.

## News

The home page "Latest from ZoneCo" section (`#latest` in `index.html`) repeats the three newest items from `news.html`. Whenever you add a news item, copy the three newest `<article class="item">` blocks from `news.html` into it.

## The American Zoning Report

`american-zoning-report.html` is ZoneCo's daily zoning news briefing (it has the standard header and footer, so site-wide counts are now 152, plus 304 for header-and-footer elements). Its content lives in `azr-editions.js` at the site root (deliberately outside `assets/`, so the one-year cache does not apply): one JSON object per edition, newest first, inserted directly below the `/* NEW EDITIONS GO HERE */` line. A scheduled Claude task adds each morning's edition and pushes it straight to `main` so it goes live without a pull request. Do not rename or move that file or the marker line, and do not hand-edit past editions unless asked. Each edition also carries a `linkedin` field (that day's ready-to-post LinkedIn text, not shown on the page); `scripts/azr_feed.py` rebuilds `azr-feed.xml`, an RSS feed whose item descriptions are those posts, so Zapier or Buffer can post to LinkedIn automatically. Rerun the script whenever `azr-editions.js` changes. The report never covers RFPs or consultant solicitations. The footer "Work" list and the overlay menu link to the page. The page is styled as a modern daily newspaper (classic Libre Caslon Display masthead, serif headlines and text, Libre Franklin labels, hairline rules) with its own styles inside the page and its own fonts (`assets/fonts/azr-*.woff2`: Libre Caslon Display for the masthead and Source Serif 4, both SIL Open Font License); it does not use the site-wide stylesheet for its content.

## Client draft codes

`client-codes.html` is an unlisted page (not in the menu, footer, or sitemap; `noindex`) that links to draft digital codes hosted under `drafts/<community>/` (each a self-contained app copied from its Claude artifact: `index.html`, `app.js`, `code-data.json`, and a map). As of December 7, 2026 no drafts are posted (Beavercreek, Cleveland Heights and University Heights were taken down at the owner's request) and the page says so. It is shared by link only, not password protected. To add a draft, copy the artifact's files into a new `drafts/<community>/` folder, add `<meta name="robots" content="noindex, nofollow">` to its `index.html`, and add a card to `client-codes.html`. The Beavercreek draft's voting and notes features only work inside its artifact; on the website they stay off.

## Cache busting

Assets are served with a one-year immutable cache (netlify.toml). After editing `assets/css/site.css`, `assets/js/site.js`, or `assets/js/map.js`, change the `?v=` value on their tags in every page (scripted replace across `*.html`, assert 152, plus the stylesheet tag in `scorecard-report-sample.html` and `lineage-report-sample.html`). Give changed images new file names rather than overwriting. `resources.html` alone also loads `assets/js/vendor/d3-7.9.0.min.js` (D3, versioned by file name), `assets/js/zoning-spread-data.js` and `assets/js/zoning-spread.js` for the "How zoning spread" map, and `assets/js/zoning-lineage.js` for the "Ordinance lineage" comparison; bump their `?v=` on that page when you edit them. `massing.html` alone loads `assets/js/vendor/three-r128.min.js` (Three.js, versioned by file name) and `assets/js/massing.js`; bump the latter's `?v=` when you edit it.

## Do not

- Do not touch `_redirects`, `netlify.toml`, `sitemap.xml`, or `robots.txt` for branding work.
- Do not resize or recompress photos in `assets/img/` unless asked.
- Do not deploy anything; this folder is a local copy.
