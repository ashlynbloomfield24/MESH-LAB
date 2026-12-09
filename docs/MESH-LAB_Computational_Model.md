# MESH LAB: Computational Model Specification (Stage B)

**Project:** MESH LAB, six-fold vs four-fold membrane protein networks
**Course:** BME 6303 Cellular Mechanobiology, Lawrence Technological University
**Author:** Ashlyn Bloomfield
**Only reference:** BME 6303 Take Home Exam 2, Question 6 (Dec 2026): *"Work with an AI to build a simple computational model to compare the structural properties of cell membrane bound protein networks with six-fold versus four-fold connectivity. Describe the relative stiffness for 2-dimensional normal or shear loading."* The exam figure shows protein nodes (circles) joined by springs.

**Value tags:** **R** reported by the reference · **P** my proposed simplification · **D** derived by the model (calculated, not looked up). There are no outside papers, so there are no **S** values.

---

## 1. What the model is

A flat, 2-D patch of identical linear springs joining point-like protein nodes, as drawn in the exam figure (R).

| Network | Geometry | Springs per node | Springs per unit area (a = 1) |
|---|---|---|---|
| **Six-fold** | Triangular lattice, 60° between neighbours | 6 (3 owned) | 2√3 / a² ≈ 3.46 (D) |
| **Four-fold** | Square lattice, 90° between neighbours | 4 (2 owned) | 2 / a² = 2.00 (D) |

### Why this model (alternatives compared)

| Option | Verdict |
|---|---|
| **Central-force spring network (chosen)** | Exactly what the exam figure draws. Two parameters (k, a). Gives the textbook contrast directly. |
| Springs + node angle stiffness k_θ | Rejected by user (interview B-2): k_θ would need a value with no reference (P guess). Would make four-fold shear small but not zero. |
| Continuum (isotropic plate with chosen E, ν) | Rejected: you would have to *assume* the answer (the moduli) instead of deriving it from connectivity. |
| Nonlinear (large-strain) springs | Rejected for now: adds complexity, and every result in the exam is a small-strain stiffness. A warning banner marks where it would matter (> 10% strain). |
| Viscoelastic (Kelvin–Voigt etc.) | Rejected: the reference gives no time behaviour. Play only ramps the load (interview decision). |

---

## 2. Parameters

| Symbol | Meaning | Value | Unit | Tag |
|---|---|---|---|---|
| k | Spring stiffness (same in both networks, interview B-1) | 1 | k (N/m if k in N/m) | P |
| a | Rest spring length / node spacing | 1 | a | P |
| N | Patch size used for calculation (N × N nodes, periodic edges) | 12 | – | P |
| N_draw | Nodes drawn on screen | 8 × 8 window of the patch | – | P |
| p | Fraction of missing links | 0 – 0.60 (default 0) | – | P (slider) |
| seeds | Random removal patterns averaged | 5, fixed | – | P |
| ε₀ | Target strain | 0 – 20% (default 5%) | – | P (slider) |
| θ | Load angle relative to the network's first spring row | 0 – 90° (default 0°) | ° | P (slider) |
| ε_warn | Linear-spring limit for the warning banner | 10% | – | P |

Because k and a are both 1, every stiffness is reported **in units of k** and as **six-fold ÷ four-fold ratios** (interview A-2).

---

## 3. Equations

### 3.1 Spring stretch (linearized)
For a spring b joining nodes i → j with rest vector **r**_b (length a, unit vector **n**_b):

  δ_b = **n**_b · (**ε r**_b) + **n**_b · (**w**_j − **w**_i)

- **ε**: 2 × 2 applied strain tensor (dimensionless)
- **w**: extra (non-affine) node displacement the network finds by relaxing (units of a)
- δ_b: change in spring length (units of a)

**Basis:** small-strain kinematics of a spring between two moving points (D). **Assumption:** strains ≲ 10%, springs stay straight, nodes are frictionless pivots (P, matches the figure).

### 3.2 Energy and equilibrium
  U = Σ_b ½ k δ_b²       W = U / A

- A: patch area. W: energy per area (units k).
- The nodes settle where U is minimal for the imposed **ε**: solve **K w = −f** by conjugate gradient (K = network stiffness matrix). For perfect lattices w = 0 (every node moves affinely); with missing links w ≠ 0.

### 3.3 Stiffnesses read from the energy
| Load (preset) | Applied strain **ε** (before rotating by θ) | Stiffness | Formula |
|---|---|---|---|
| ⭕ Area stretch / 🤏 squeeze | [[e,0],[0,e]] (±) | Area (2-D bulk) modulus K_A | K_A = W / (2e²) |
| ↗️ Shear | [[0,γ/2],[γ/2,0]] (simple shear) | Shear modulus μ | μ = 2W / γ² |
| ↔️ Stretch (uniaxial) | [[e,0],[0,0]] | Uniaxial strain modulus C₁₁ | C₁₁ = 2W / e² |

Rotating by θ: **ε**_θ = R(θ) **ε** R(θ)ᵀ.
**Stress** shown on graphs and readouts: σ = stiffness × strain (units k, i.e. force per length). Spring tension for the heat map: T_b = k δ_b.

### 3.4 "Per-spring view" (interview B-1)
  stiffness per spring = stiffness ÷ (springs per unit area × a)
This removes the advantage of simply having more springs and leaves only the effect of geometry.

---

## 4. Derived results (checked numerically, `scripts/verify-moduli.mjs`)

### 4.1 Perfect networks (p = 0), units of k
| | Six-fold | Four-fold, θ = 0° | Four-fold, 15° | 30° | 45° | Ratio six ÷ four (θ = 0°) |
|---|---|---|---|---|---|---|
| **Area modulus K_A** (normal, all directions) | **0.866** (= √3/2) | 0.500 | 0.500 | 0.500 | 0.500 | **1.73×** |
| **Shear modulus μ** (simple shear) | **0.433** (= √3/4) | **0.000** | 0.125 | 0.375 | 0.500 | **∞ (four-fold is floppy)** |
| **Uniaxial C₁₁** | 1.299 (= 3√3/4) | 1.000 | 0.875 | 0.625 | 0.500 | 1.30× |

- The six-fold numbers do not change with θ: **isotropic** (D). They match the closed-form values √3/2, √3/4, 3√3/4 to 4 decimals (verification).
- Four-fold shear follows μ(θ) = (k/2)·sin²(2θ) and uniaxial C₁₁(θ) = k(1 − ½ sin²2θ) (D, fits all four angles). Its shear is **zero** when the shear runs along the spring rows: the squares collapse into rhombi with no spring stretched (a floppy mode).

### 4.2 Per-spring view (÷ springs per area)
| | Six-fold | Four-fold |
|---|---|---|
| Area modulus per spring | 0.250 | 0.250 (same) |
| Shear per spring | 0.125 at every angle | 0 → 0.250 depending on angle; **average 0.125** |

**Honest finding:** per spring, the two networks are equally stiff *on average*. The six-fold network's advantage is not more stiffness per spring; it is that **triangles cannot change shape without stretching a spring**, so it has **no soft direction**. The four-fold network concentrates its stiffness along its spring rows and has **zero** stiffness in the matching shear direction.
*(This corrects my Stage B question preview, which said six-fold stays stiffer after normalizing. It does not, on average.)*

### 4.3 Missing links (12 × 12 patch, mean of 5 seeds, θ = 0°)
| Missing | Six-fold K_A | Six-fold μ | Four-fold K_A | Four-fold μ |
|---|---|---|---|---|
| 0% | 0.866 | 0.433 | 0.500 | 0 |
| 10% | 0.614 | 0.295 | 0.129 | 0 |
| 20% | 0.321 | 0.157 | 0.046 | 0 |
| 30% | 0.086 | 0.042 | 0.004 | 0 |
| 40% | 0 | 0 | 0 | 0 |

- **Six-fold** degrades gradually and becomes floppy between ~30% and 40% missing (D, this patch size).
- **Four-fold** loses most of its normal stiffness with the first few missing links: one break makes a whole spring row unable to carry load. Its numbers **depend on patch size** (bigger patch → closer to zero); the UI will say so (P limitation).

---

## 5. Architecture

```
src/models/
  lattice.ts     build six-fold / four-fold patch (nodes, springs, periodic edges)
  dilute.ts      remove fraction p of springs (seeded random)
  solve.ts       linearized energy, conjugate-gradient relaxation → w, spring tensions
  moduli.ts      K_A, μ, C11 at angle θ; per-spring view; ratios
  simulate.ts    pure function: (network, preset, ε0, θ, p) → frames for Play
                 (strain ramp 0 → ε0, node positions, tensions, stress)
  parameters.ts  every value + tag for the Model parameters panel
```
The drawing, readouts and graphs read only `simulate` output (template rule).

## 6. Inputs, presets and ranges
| Control | Range | Default |
|---|---|---|
| Network | ● Six-fold (blue #0071E3) · ● Four-fold (teal #30B0C7) | Six-fold |
| Presets | ↔️ Stretch · ⭕ Area stretch · 🤏 Area squeeze · ↗️ Shear | ↗️ Shear |
| Strain ε₀ | 0 – 20%, step 0.5% | 5% |
| Load angle θ | 0 – 90°, step 5° | 0° |
| Missing links p | 0 – 60%, step 5% | 0% |
| Display | 2× / True scale · Tension heat map · Per-spring view | 2×, off, off |

**Warning banner** when ε₀ > 10%: "Beyond the small-strain spring model; real springs would stiffen or buckle."

## 7. Outputs and graphs
Readouts: stress, area modulus, shear modulus, uniaxial modulus, six ÷ four ratio.
2 × 2 graphs: (1) stress vs strain during Play (straight lines: the slope is the stiffness, because the model is linear); (2) stiffness vs load angle 0–90°; (3) stiffness vs missing links 0–60%; (4) bars: normal vs shear stiffness. Blue vs teal overlaid in Compare.

## 8. Verification checks (become automated tests)
1. Six-fold K_A, μ, C₁₁ equal √3/2, √3/4, 3√3/4 (±0.1%) at every θ.
2. Four-fold K_A = 0.5, μ(0°) = 0, μ(45°) = 0.5, μ(θ) = ½ sin²2θ.
3. Per-spring area modulus equal for both (0.25).
4. Energy ≥ 0; stress changes sign between area stretch and squeeze; stiffness never rises as links are removed.
5. Perfect lattice: relaxation leaves w ≈ 0.
6. Full sweep: network × preset × θ (0–90 by 15) × p (0–60 by 10) × ε₀ {0, 5, 20%} gives finite outputs.

## 9. Assumptions and limitations
- Linear springs, small strain, straight springs, free pivots at nodes, no bending or angle stiffness (P).
- Identical k and a in both networks (P, interview). Real membrane networks (e.g. spectrin) are not perfect lattices and their springs are entropic; out of scope (no reference).
- 2-D only, no out-of-plane bending, no lipid bilayer contribution, no time effects.
- Missing-links results depend on patch size and random pattern (5 fixed seeds).
- This is **verification** (model vs exact lattice formulas), **not experimental validation**.

## 10. Answer to exam Q6 (draft, finalised in Stage E)
Under 2-D **normal (area) loading**, both networks resist deformation, but with the same springs the six-fold network is about **1.7× stiffer** (K_A = 0.87k vs 0.50k), and it is equally stiff in every direction. Under **shear**, the six-fold network keeps a finite shear modulus (μ = 0.43k, the same at every angle) because each triangle can only change shape by stretching a spring. The four-fold network has **zero shear stiffness** when the shear runs along its spring rows: the squares collapse into rhombi without stretching any spring. It is only stiff (up to 0.5k) for shear at 45°. So the six-fold network is stiffer in normal loading and, crucially, **stable in shear and isotropic**, while the four-fold network is anisotropic and mechanically unstable in shear unless something extra (cross-links or angle stiffness at the nodes) is added. Per spring, both carry the same area stiffness; the six-fold advantage comes from triangulated geometry, not just more springs.
