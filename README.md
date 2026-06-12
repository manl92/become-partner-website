# Tapkite partneriu — Gera dovana

A modern partner-acquisition landing page for Gera dovana, built with Vite, GSAP (ScrollTrigger + SplitText), Lenis smooth scrolling, and a Three.js hero scene of floating gift boxes.

Content is in Lithuanian, restructured and rewritten from [tapkitepartneriu.geradovana.lt](https://tapkitepartneriu.geradovana.lt/).

## Development

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Notes

- **Contact form** currently simulates submission client-side. Wire it to a real endpoint in `src/js/ui.js` (`initForm`), where the `fetch` call is stubbed.
- Animations respect `prefers-reduced-motion`: smooth scroll, the preloader, the pinned horizontal section, and the Three.js float are all disabled or made static for those users.
- The hero 3D scene degrades gracefully: if WebGL is unavailable, the hero remains fully usable as a typographic layout.
