# Shivam Kumar — Portfolio

Next.js (App Router), TypeScript and Tailwind CSS, exported as a static site.

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build      # writes the static site to out/
npm run preview    # serves out/
```

- `src/data/portfolio.ts`: all copy, numbers and chapter colours.
- `src/components/`: the scrolling left column and the fixed 3D stage.
- `src/scene/formations.ts`: where the 1,000 cubes go for each chapter.
- `src/scene/engine.ts`: rendering, transitions and drag.

## Deploying

- **Vercel:** import the repo; no configuration needed.
- **GitHub Pages:** build with the variables below and publish `out/`.

| Variable | When to set it |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Off Vercel: the site's origin, e.g. `https://user.github.io`. Link-preview images need it. |
| `NEXT_PUBLIC_BASE_PATH` | GitHub Pages project sites only: `/<repo>`. |
