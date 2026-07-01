# cycling-incubators-web

Website for **Loek Luijbregts / Cycling Incubators B.V.**

Editorial, light-and-bold design targeting DMOs and cycling tourism destinations.

---

## Stack

- HTML5 (semantic, accessible)
- Vanilla CSS — custom properties, Grid, Flexbox, `clamp()` for fluid type
- Vanilla JS — IntersectionObserver, counter animation, parallax, no dependencies
- Google Fonts: **Bricolage Grotesque** (display) · **Cormorant Garamond** (serif accents) · **Plus Jakarta Sans** (body)

No build step. No framework. No bundler.

---

## Local development

Open `index.html` directly in any browser — or run a local server for clean reload:

```bash
npx serve .
# or
python3 -m http.server 8000
```

---

## Deploying

Static site. Works with any host:

| Platform | Steps |
|---|---|
| **GitHub Pages** | Settings → Pages → source: `main` branch, root `/` |
| **Netlify** | Drag & drop the folder, or connect this repo |
| **Vercel** | `npx vercel` in root, or import repo via dashboard |

---

## Customisation

All design tokens live in `:root` in `css/style.css`:

```css
--accent:  #C47332;   /* warm amber — change this to shift the whole palette */
--bg:      #F9F8F5;   /* off-white canvas */
--bg-dark: #100F0D;   /* near-black for dark sections */
```

Font swap: replace the Google Fonts `<link>` in `index.html` and update `--f-display`, `--f-serif`, `--f-body` in CSS.

---

## Images

All images are **Unsplash placeholders** — replace with actual photography from Loek's portfolio.

Priority replacements:
1. `hero__image` — hero portrait/landscape shot
2. `about__img-wrap img` — Loek's actual headshot or cycling photo
3. Case study images — real campaign photos from Luxembourg, Flanders, Turkey, GRAVAA, Morocco

---

## File structure

```
cycling-incubators-web/
├── index.html          # All content and structure
├── css/
│   └── style.css       # Full design system
├── js/
│   └── main.js         # Nav, reveals, counters, parallax
└── README.md
```

---

## Contact

loek@cyclingincubators.com · [linkedin.com/in/loekluijbregts](https://linkedin.com/in/loekluijbregts)
