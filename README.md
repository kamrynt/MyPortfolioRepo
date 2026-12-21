# kamryntate.com

Kamryn Tate's portfolio: data, production and games. It's a static site (plain HTML, CSS and a little JavaScript), so there's no build step. GitHub Pages serves it from the repository root.

## Pages
- `index.html`: Home. "Choose your adventure" role classes, featured work, the Bison's how-I-work cards, game clips and testimonials.
- `play.html`: the card deck of playable games.
- `about.html`: About.
- `resume.html`: the web resume, with "Order by" and print styles. `assets/kamryn-tate-resume.pdf` is the download.
- `work/*.html`: case studies. `work/esports-data-dashboard.html` is the interactive dashboard.
- `404.html`, `robots.txt`, `sitemap.xml`.

## Role links
Send each employer a link that opens on their role:
- https://kamryntate.com/?role=data
- https://kamryntate.com/?role=production
- https://kamryntate.com/?role=games
- https://kamryntate.com/?role=marketing

The resume takes the same parameter, for example `resume.html?role=production`. Role links skip the first-visit intro. Add `?intro=1` to replay it.

## Editing
- Colors, fonts and shared components are in `assets/css/site.css`. Each page has its own CSS and JS file.
- Featured work cards are in `index.html`, inside `<div class="work-grid">`. Each card has `data-in` (which classes show it) and a `--data`, `--production`, `--games` or `--marketing` order.
- Rogue Bison's play link: set `ROGUE_BISON_URL` at the top of `assets/js/play.js` once the itch.io page is live.
- Regenerate the resume PDF after editing `resume.html`: open it in Chrome, Print, Save as PDF (Letter), and replace `assets/kamryn-tate-resume.pdf`.

## Preview locally
```
python3 -m http.server 8000
```
Then open http://localhost:8000.

The Bison character art is a purchased, licensed asset.
