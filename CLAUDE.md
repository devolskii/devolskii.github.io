# devolskii portfolio — instructions for Claude Code

Static portfolio homepage: a black-and-white manga workshop illustration, desktop 16:9 + mobile 9:16, with clickable objects that jiggle on hover. Built with React + Vite in plain JavaScript. Deploys to GitHub Pages from `dist/` via GitHub Actions. Keep dependencies minimal: no router, state library, CSS framework, or TypeScript unless asked.

- `npm run dev` to develop, `npm run build` to output `dist/`, `npm run preview` to check the build

## Structure

- `index.html` + `src/home.jsx`: homepage entry. The other root HTML files share `src/subpage.jsx`, which picks the page by `data-page`.
- `src/pages/`: one component per page. `src/components/`: `Stage`, `Hotspot`, `LoopVideo`, `SrNav`, `PageShell`, `Panel`, `Menu`, `Drawer`, `Caption`, `ScrollProgress`.
- `src/hooks/useLayout.js`: the only place the desktop/mobile layout is chosen
- `src/data/hotspots.json`: single source of truth for hotspot positions, labels and links
- `public/assets/`: artwork, served byte-for-byte. No image optimization plugins.
- Separate pages, not client-side routes, so links like `music.html` work directly on GitHub Pages. To add a page: root HTML file, component, entry in `src/pages/registry.js`, name in `vite.config.js`.
- Clicking an object opens its page in `Panel`, a centered native `<dialog>` over the homepage; the tail points at the object. The same component also renders at its own URL, so write content once in `src/pages/`. `PageShell` drops the back link inside the panel. The open panel is stored in `history.state` (`src/hooks/usePanelHistory.js`), so Back closes it; always close through that hook. Keep real `href`s on hotspots for new tabs and direct links.
- Scroll tour, desktop layout only (`src/hooks/useScrollTour.js`): the mobile layout does not scroll and has no progress bar, by request. `.scroll-length` gives the homepage 80vh of scroll per object. Along each stretch the object jiggles, its panel opens, then closes. These panels are non-modal: no focus change, no history entry. Click-opened panels are modal and lock the scroll. `ScrollProgress` is the bar at the bottom. The scrollbar is hidden so it cannot shrink the stage.
- Loading screen: `#loader` in `index.html` shows `public/assets/loading.svg` (hammer driving a nail) on first load and on every layout switch. `src/hooks/useLoadedLayout.js` fades it in, swaps the layout behind it, and hides it once that layout's images are decoded. It still takes the layout from `useLayout.js`.
- Menu, listing the objects from `hotspots.json` through `MenuLinks`. Desktop layout: `Menu`, a hamburger in the image's top-left corner, not the screen's (bare `react-icons` icon, no border or background), with a native popover. Mobile layout: no button; `Drawer` is pulled in by a swipe starting in the left 80px (`src/hooks/useDrawerSwipe.js`), because phones keep the very edge for their own Back swipe.
- `Caption` is brush lettering inside the stage, drawn to match the title. Mobile always shows "Tap items to explore", or the open page's name, with the credit in small print under it. Desktop shows only the credit, in the extra stretch of scroll after the last object. `caption-erase.svg` in each layout's assets rubs out the bottom of the drawing behind it, by request; the base, loop and poster files are untouched. It sits at `z-index: 2`, above the base and loop but behind the object cutouts. When the window leaves a strip under the artwork it moves down to straddle the edge (`--drop`), so the stage may show content below its box. Font: Knewave (OFL, `src/fonts/`); `src/styles/ink.svg` adds the bristle gaps.
- Tab icon and link previews: `headTags` in `vite.config.js` adds them to every page from its own `<title>` and description, so each root HTML file needs both. The published address is `site` there. `public/preview.jpg` (1200x630) is the whole desktop `poster.webp`, uncropped, with `#fcfcfc` margins; `favicon.png` and `apple-touch-icon.png` are rendered from `favicon.svg`.
- `base` is `'./'`. Build `public/` URLs with `assetUrl()`, never a hardcoded `/assets/...`. Pages must stay at the root level for this to work.

## Homepage layout: fit, never crop

The whole artwork must be visible on any phone, PC, or resized window, as large as it can be. No cropping, no stretching. The page scrolls only to drive the desktop tour; the stage stays fixed and never moves with it. Margins on two opposite sides are expected whenever the window's shape differs from the artwork's.

How it works:
- `.stage` keeps the artwork's exact aspect ratio (16/9 desktop, 9/16 mobile) and scales uniformly until it touches the viewport in at least one dimension without exceeding either. `.wrap` is `position: fixed; inset: 0` and the stage is centered in it.
- Desktop stage: `width: min(100dvw, calc(100dvh * 16 / 9)); aspect-ratio: 16 / 9`
- Mobile stage: `width: min(100dvw, calc(100dvh * 9 / 16)); aspect-ratio: 9 / 16`
- Use `min()`, not `max()`: `max()` fills the screen and crops the art.
- Keep the `100vw`/`100vh` fallback lines before the `dvw`/`dvh` lines for older browsers.
- The margins are `#fcfcfc`, set on `body.home`, to blend with the white of the artwork (not the UI paper color). Do not fill them with black, blurred, or stretched artwork.
- Pick the layout by viewport shape, not by device or user-agent: aspect ratio wider than 1/1 uses desktop, 1/1 or narrower uses mobile. The query lives only in `src/hooks/useLayout.js`; do not add a second copy in CSS.

Never stretch:
- Do NOT set the stage to `width: 100vw; height: 100dvh`, do NOT use `object-fit: fill`, `background-size: 100% 100%`, or unequal `scaleX`/`scaleY`.
- Never crop, re-export, or regenerate the image/video files to fit a screen.
- Do not try to remove the margins by cropping or distorting. If margin-free ever becomes a requirement, that needs new artwork variants: ask first.

Alignment:
- Base image, loop video, poster, layer cutouts, and hotspots all live inside the same `.stage` box, so they scale together and nothing drifts.
- Hotspot coordinates are percentages of the stage, never of the viewport. Do not position layers or hotspots with `vw`/`vh`/`fixed`.
- Keep the stage dead center. If you move it, move the whole stage only, never individual layers.

## Artwork and hotspots: hard rules

- The cutouts in `layers/`, `base-clean.webp` and the loops were rebuilt on 2026-12-28 from `poster.webp`: cutouts follow each object's ink outline, and the base and loops match those outlines. They are a matched set. Do NOT regenerate, redraw, or re-export any of them, or the posters, without asking first.
- If a cutout's outline ever changes, the base, that layout's loop, and its `box_pct` must be rebuilt together. Always cut from `poster.webp`, never from screenshots or an existing cutout.
- `artwork-originals/` is the untouched artwork as supplied. Never edit, delete, or serve it; keep it outside `public/`.
- Alignment is pixel-matched via `src/data/hotspots.json`: each `box_pct` is its cutout's exact crop. Do not round or nudge it.
- Headphone cables, the flag pole, and cast shadows stay in the base on purpose; only the object itself moves.
- Hotspot positions live only in `src/data/hotspots.json`; `Hotspot` generates the inline styles. Never hardcode positions in components or CSS.
- Click areas follow each object's outline: `hit` in `src/data/hotspots.json` is a polygon in % of the object's box. Only `.hit` takes the pointer, because the rectangular boxes overlap (the guitar's box covers most of the desktop flag). If a cutout changes, rebuild its `hit` too.
- `loop.webm` is a separate 12s, 24fps seamless animation per layout (desktop 1920x1080, mobile 1080x1920): chimney smoke and birds outside the window, plus swinging crane hooks on desktop. It is rendered from that layout's `base-clean.webp`; everything outside the glass stays still so the cutouts stay aligned. Smoke must stay behind the window frames, the character and the title lettering, and the last frame must run into the first.
- With `prefers-reduced-motion`, `LoopVideo` renders no video and the still base image shows instead.
- The title works differently from the other objects: its lettering stays in the base and loops. On hover/focus/tap, `title-under.webp` (clean background) hides the drawn title while `title.webp` jiggles on top; both are invisible at rest. It has its own gentler `jiggle-title` animation because the lettering is wide and touches the top edge of the desktop art.
- The person (links to `socials.html`) works like the title: drawn in the base and loops, with `person-under.webp` and `person.webp` shown only on hover/focus/tap, and its own `jiggle-person`. Its cutout continues about 45px behind the books (desktop) and laptop (mobile) so no gap opens when it moves; keep its `z` below those objects.
- Palette: paper `#f5f2ea` (homepage margins are `#fcfcfc`), ink `#111`, accent dark red `#7d1d1d`. Monospace UI type.
- Preserve accessibility: `aria-labels`, focus-visible jiggle/outline, sr-only nav, `prefers-reduced-motion`.
- Only the active layout is mounted, so only its video loads. Switching layouts must unmount the old stage (the `key` in `Home.jsx`).
- Keep the hover/focus jiggle in CSS, not React state. Only the `.jiggling` class comes from React: the desktop scroll tour, the open panel's object on mobile, and on both layouts each object in turn at a fixed interval once the visitor has been idle, carrying on where it left off (`src/hooks/useIdleJiggle.js`, off with `prefers-reduced-motion`).
- Touch: the first tap opens an object's panel. On mobile the caption then names that page ("Music, 4 of 8"), so the veil fades out above it and panels stay clear of it. Keep `:hover` rules inside `@media (hover: hover)`, because phones leave `:hover` stuck after a tap.

## Acceptance checks before calling layout work done

Test the production build (`npm run build` + `npm run preview`), not just the dev server. Screenshot or resize-test at: 2560x1080 (21:9), 1920x1080, 1366x768, 1024x768 (4:3), 800x800 (square), 768x1024 (3:4), 390x844, 360x800. At every size verify:
- The entire artwork is visible and centered, touching two opposite screen edges (all four only when the window matches its ratio); no visible scrollbars, and the stage does not move while scrolling
- No stretching: circles stay circular, lettering keeps its proportions
- Layers stay glued to the drawing at rest; hover jiggle, labels and taps work across the whole visible shape of every object, not just at one spot
- Correct layout for the shape, and only that layout's video is loaded
- No console errors or 404s, including when served under a subpath like `/repo/`
