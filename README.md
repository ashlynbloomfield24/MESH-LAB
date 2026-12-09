# MESH LAB

**Six-fold vs four-fold connected membrane protein networks: an interactive spring-network model.**

Live site: https://ashlynbloomfield24.github.io/MESH-LAB/

**Author:** Ashlyn Bloomfield · **Course:** BME 6303 Cellular Mechanobiology, Lawrence Technological University · Take Home Exam 2, Question 6

## Objective

Build a simple computational model that compares the structural properties of cell-membrane-bound protein networks with six-fold versus four-fold connectivity, and describe their relative stiffness under 2-D normal and shear loading.

## Features

- **Simulation:** a patch of protein nodes joined by identical springs. Choose Six-fold or Four-fold, apply a load preset (↔️ stretch, ⭕ area stretch, 🤏 area squeeze, ↗️ shear), set strain and load angle, remove a fraction of links, and press Play to watch the load ramp up.
- **Compare mode:** both networks side by side under identical loading, with a numbers table and an auto-written "why they differ" explanation.
- **Graphs:** stress vs strain, stiffness vs load angle, stiffness vs missing links, normal vs shear stiffness.
- **Display options:** 2× / true-scale deformation, spring-force heat map, per-spring view.
- **Learn:** six short lessons, ending with the answer to the exam question.
- **References:** the source, value tags, and an About this project card.

## The model

Linear (small-strain) central-force springs, stiffness k = 1 and length a = 1, on a 12 × 12 periodic patch. Node displacements are found by minimizing spring energy (conjugate gradient); each stiffness is read from the stored energy. Full equations, assumptions and verification are in [`docs/MESH-LAB_Computational_Model.md`](docs/MESH-LAB_Computational_Model.md).

| (units of k) | Six-fold | Four-fold |
|---|---|---|
| Area modulus K_A | 0.866 | 0.500 |
| Shear modulus μ | 0.433 at every angle | 0 along its rows → 0.5 at 45° |
| Stretch modulus C₁₁ | 1.299 at every angle | 1.0 along its rows → 0.5 at 45° |

**Value tags:** R = from the reference · P = proposed simplification · D = derived by the model.

## Reference

Lawrence Technological University. BME 6303 Cellular Mechanobiology, Take Home Exam 2, Question 6 (December 2026). This is the only reference; all other values are derived. The model was developed in collaboration with an AI assistant (Claude, by Anthropic), as the exam question asks.

## Assumptions and limitations

- Linear springs, small strain (a warning appears above 10%), free pivots at nodes, no bending or angle stiffness.
- Identical k and a in both networks; 2-D only; no time effects; no lipid bilayer.
- Missing-link results depend on patch size and random pattern (5 fixed patterns).
- Verification against exact lattice formulas only. **Not experimentally or clinically validated.**

## Run locally

```bash
npm install
npm run dev      # development server
npm test         # model verification tests + full input sweep
npm run build    # production build in dist/
```

## Update the live site

```bash
npm run deploy   # builds and publishes dist/ to the gh-pages branch
```

## Project structure

```
docs/            model specification and exam answer
public/          favicon
scripts/         standalone check of the derived moduli
src/components/  NetworkViz, Controls, PlaybackBar, ResultsGraphs, CompareResults, InfoTip, Navigation, Footer
src/pages/       Simulation, Learn, References
src/models/      network.ts (lattice + solver), loading.ts (loads, moduli, drawing frames), __tests__/
src/data/        presets, glossary, learnContent
src/styles/      global.css (shared design tokens), mesh.css
```

## License

MIT © 2026 Ashlyn Bloomfield
