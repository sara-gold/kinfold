# Kinfold website

The website for **Kinfold**, a robotic stroller that lets grandparents who need a little steadying take their grandchild out on their own. It's an entry to the Stanford Center on Longevity Design Challenge 2026–27.

It's a plain static site: HTML, CSS and JavaScript with no build step. The 3D model is drawn with [three.js](https://threejs.org), which loads from a CDN.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home: hero with a stroller/walker toggle, then a scroll-driven 3D tour in four chapters |
| `design.html` | How it works: the two modes, the transformation, the robotics and a comparison table |
| `evidence.html` | Simulation results, what is simulated, and the roadmap |
| `about.html` | Why Kinfold exists, the design challenge, and FAQ |
| `viewer.html` | Interactive 3D viewer with transformation, views and five colorways |
| `404.html` | Not-found page |

Shared styles live in `assets/site.css`. Page-specific code is in `assets/tour.*` (home) and `assets/viewer.*` (3D viewer). The tour chapters are in `assets/tour-content.js`.

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import this GitHub repository.
2. Set **Framework Preset** to **Other**. Leave the build command and output directory empty.
3. Deploy. `vercel.json` turns on clean URLs, so `/design` serves `design.html`.

Every push to `main` redeploys automatically.

## Editing the wording

All the text on the site can be edited in one place:

1. Run `python3 tools/make_text_file.py`. It writes `site-text.html`.
2. Open `site-text.html` in a browser, retype any text, and click **Download edited copy**.
3. Run `python3 tools/apply_text_file.py ~/Downloads/kinfold-site-text-edited.html` (add `--dry-run` first to preview). It writes every change back into the right page or script, including text repeated across pages.
