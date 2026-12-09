# BME 6303 Take Home Exam 2, Question 6

**Ashlyn Bloomfield**

## Part 1 (10 pts): Computational model

Working with an AI assistant (Claude), I built **MESH LAB** (https://ashlynbloomfield24.github.io/MESH-LAB/), an interactive spring-network model of the two networks in the exam figure.

- **Structure:** protein nodes joined by identical linear springs (stiffness k, rest length a). The six-fold network is a triangular lattice (6 springs per node); the four-fold network is a square lattice (4 springs per node). Nodes are free pivots.
- **Mechanics:** a 12 × 12 periodic patch is given a small 2-D strain ε. Each spring's stretch is δ = n·(εr) + n·(w_j − w_i); the node displacements w are found by minimizing the spring energy U = Σ ½kδ² (conjugate gradient).
- **Stiffness from energy (W = U/area):** area modulus K_A = W/(2e²) for equal stretch e in all directions; shear modulus μ = 2W/γ² for simple shear γ; stretch modulus C₁₁ = 2W/e². The load can be rotated by an angle θ relative to the spring rows, and a fraction of springs can be removed at random.
- **Verification:** the six-fold results match the exact lattice values √3k/2, √3k/4 and 3√3k/4 at every angle (36 automated tests). This is verification of the model, not experimental validation.

## Part 2 (10 pts): Relative stiffness under 2-D normal and shear loading

| (units of k) | Six-fold | Four-fold | Six ÷ four |
|---|---|---|---|
| Area (normal) modulus K_A | 0.866 | 0.500 | 1.73× |
| Stretch modulus C₁₁ (along rows) | 1.299 | 1.000 | 1.30× |
| Stretch modulus C₁₁ (at 45°) | 1.299 | 0.500 | 2.60× |
| Shear modulus μ (along rows) | 0.433 | **0** | ∞ |
| Shear modulus μ (at 45°) | 0.433 | 0.500 | 0.87× |

**Normal loading.** Both networks resist normal loading. With identical springs, the six-fold network is about **1.7× stiffer** in area (biaxial) loading and 1.3× stiffer in stretch along the rows. Its stiffness is the same in every direction (isotropic). The four-fold network is stiff along its spring rows but only half as stiff in stretch at 45°.

**Shear loading.** The six-fold network has a finite shear modulus, **μ = √3k/4 ≈ 0.43k at every angle**, because a triangle cannot change shape unless one of its sides changes length. The four-fold network has **zero shear stiffness** when the shear runs along its spring rows: the squares fold into rhombi, the springs only rotate about the nodes, and none is stretched (a floppy mode). Its shear stiffness depends strongly on direction, μ = (k/2)·sin²2θ, reaching 0.5k only at 45°.

**Why.** Per spring, the two networks carry the same area stiffness (0.25k) and the same shear stiffness averaged over all directions. So the six-fold advantage is not just "more springs": **triangulation removes the soft shear direction**, makes the network isotropic, and lets load reroute around broken links. In the model, with 10% of links removed, the six-fold network keeps about 71% of its area stiffness but the four-fold network only about 26%.

**Conclusion.** Six-fold connected networks are stiffer under normal loading and, crucially, stable and equally stiff in all directions under shear. Four-fold connected networks are anisotropic and mechanically unstable in shear unless something extra, such as diagonal cross-links or angular stiffness at the nodes, is added.
