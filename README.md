# Juan Fernandez — Portfolio

A one-page portfolio: an animated night sky with a five-star constellation
(LPT → Georgia Tech → Ripley's → UCF → Early Work). Click a star to read about it.
Built with Vite, React and TypeScript. It's fully static, with no backend.

## Preview it locally

```powershell
cd C:\Users\JuanFernandez\Desktop\portfolio
npm install        # first time only
npm run dev        # opens at http://localhost:5173
```

To check the real production build the way GitHub Pages will serve it:

```powershell
npm run build
npm run preview -- --base /portfolio/   # http://localhost:4173/portfolio/
```

## Where to edit things

| What | Where |
| --- | --- |
| All text, the five stars, skills, star positions | `src/content/portfolio.ts` |
| Email (shown under your title) / LinkedIn / Résumé links | `links` in `src/content/portfolio.ts` |
| Your résumé link | paste the Google Drive link into `links.resume.href` in `src/content/portfolio.ts` (the button stays hidden while it is empty) |
| Carousel images | put files in `public/images/<entry>/`, then list them under that entry's `images` in `src/content/portfolio.ts` (path, alt text, caption) |
| Colors and fonts | top of `src/index.css` |
| Length of the fly-through intro | `--intro` in `src/index.css` and `INTRO_MS` in `src/components/SkyBackground.tsx` (keep them about equal) |

Search `portfolio.ts` for **PLACEHOLDER** to find everything that still
needs your real info. While a link is still a placeholder, `npm run dev`
shows a pink "placeholder" tag (a dot on phones) next to it. The tag never
appears in the built site.

Image tips: an entry with **no** images hides the image area. An entry with **one**
image shows it without arrows. Two or more images get swipe, arrows and a counter.

## How it's put together

- `src/App.tsx` is the page. It tracks which star is selected and whether the phone "Read more" view is open.
- `src/components/SkyBackground.tsx` draws the fly-through intro, the Milky Way and the slowly drifting, twinkling stars (canvas).
- `src/components/Constellation.tsx` draws the five clickable stars and their lines.
- `src/components/DesktopPanel.tsx` is the big panel on the right (desktop).
- `src/components/MobileCard.tsx` and `EntryDialog.tsx` are the phone card and the full-screen view.
- `src/components/EntryContent.tsx` is the text of one entry, shared by all three views.
- `src/components/Carousel.tsx` is the image carousel.

Accessibility: every star is a real button (Tab, Enter and the arrow keys all
work). The full-screen view closes with Escape and returns focus to "Read more".
All animation stops when the device has "reduce motion" turned on.

## Hosting (later)

`vite.config.ts` uses `base: './'`, so the build works at any GitHub Pages
project URL (`username.github.io/repo-name/`) without changes. No repo,
remote or deploy workflow has been set up yet.
