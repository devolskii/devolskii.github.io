# devolskii — manga workshop portfolio

React + Vite, no router. Each section is its own HTML page.

```bash
npm install
npm run dev      # develop
npm run build    # output to dist/
npm run preview  # check the build
```

- Homepage: `src/pages/Home.jsx`. Desktop (16:9) and mobile (9:16) artwork, picked by viewport shape.
- Links, labels and positions: `src/data/hotspots.json`. `box_pct` is [left, top, width, height] in % of the stage.
- Subpages: `src/pages/`, currently placeholders. They open in a panel on the homepage and also work at their own URL.
- Touch devices: the first tap shows the label, the second opens the panel.

- Original supplied artwork: `artwork-originals/` (backup, not deployed).

## Deploy
Push to `main` on GitHub with Settings → Pages → Source set to "GitHub Actions".

## MP4 fallback
Browsers that can't play the WebM loop show the still poster. To add H.264, run `bash scripts/make-mp4.sh`, then add the source in `src/components/LoopVideo.jsx`.
