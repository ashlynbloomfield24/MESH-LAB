export interface InfoEntry {
  title: string;
  what: string;
  why: string;
  how: string;
  source?: string;
}

const EXAM = 'BME 6303 Take Home Exam 2, Q6 (network drawings)';
const MODEL = 'Derived by this model (see Model documentation)';

export const INFO: Record<string, InfoEntry> = {
  network: {
    title: 'Network connectivity',
    what: 'How many springs meet at each protein node. Six-fold: 6 neighbours, forming triangles. Four-fold: 4 neighbours, forming squares.',
    why: 'Connectivity, not just spring stiffness, decides whether a network can resist every kind of deformation.',
    how: 'Both networks use identical springs (stiffness k, length a). Only the geometry differs.',
    source: EXAM,
  },
  compare: {
    title: 'Compare',
    what: 'Shows the six-fold and four-fold networks side by side under exactly the same load.',
    why: 'Differences you see come only from connectivity, because every other input is shared.',
    how: 'Both networks are solved with the same strain, angle and missing-link fraction.',
  },
  preset: {
    title: 'Load presets',
    what: 'Four basic 2-D loads: stretch in x, equal stretch in all directions (area), equal squeeze, and simple shear.',
    why: 'The exam asks about normal and shear loading. Area loads probe normal stiffness in every direction at once.',
    how: 'Each preset sets the deformation applied to the patch edges; the network then relaxes to equilibrium.',
    source: EXAM,
  },
  strain: {
    title: 'Strain',
    what: 'How much the patch is deformed: stretch as a fraction of length, or shear as sideways slide per unit height (γ).',
    why: 'Stiffness is the ratio of stress to strain, so strain is the input every stiffness is measured against.',
    how: 'Linear (small-strain) springs: stress grows in proportion to strain. Above 10% a warning appears.',
  },
  angle: {
    title: 'Load angle',
    what: 'The angle between the load and the first row of springs in the network.',
    why: 'A four-fold network is much stiffer along its spring rows than at 45°; a six-fold network is the same at every angle (isotropic).',
    how: 'The network is rotated by this angle under fixed load arrows; the strain is rotated into the network frame before solving.',
    source: MODEL,
  },
  missing: {
    title: 'Missing links',
    what: 'The percentage of springs randomly removed from the network.',
    why: 'Real protein networks have breaks and defects. This shows how robust each connectivity is.',
    how: 'Springs are removed with a fixed random pattern (pattern 1 is drawn). Graph 3 averages 5 patterns on a 12 × 12 patch.',
    source: MODEL,
  },
  scale: {
    title: 'Deformation scale',
    what: 'Draws deformation at 2× so small strains are visible, or at true scale.',
    why: 'Real strains of a few percent are hard to see.',
    how: 'Only the drawing is magnified. Every number is always true scale.',
  },
  heatmap: {
    title: 'Spring force heat map',
    what: 'Colours each spring by how hard it is pulled or pushed.',
    why: 'Shows which springs carry the load. In four-fold shear along the rows, no spring is loaded at all.',
    how: 'Spring force = k × stretch, from the same solution as the numbers. Darker blue = larger force.',
  },
  perSpring: {
    title: 'Per-spring view',
    what: 'Divides each stiffness by the number of springs per unit area.',
    why: 'The six-fold network has more springs (3.46 vs 2 per a²). This separates "more springs" from "better geometry".',
    how: 'Stiffness ÷ springs per area. Per spring, both networks have the same area stiffness (0.25 k).',
    source: MODEL,
  },
  K: {
    title: 'Area (normal) modulus K_A',
    what: 'Resistance to equal stretching or squeezing in all directions (2-D bulk modulus).',
    why: 'Measures normal stiffness independent of direction.',
    how: 'K_A = W / (2e²), where W is spring energy per area and e the stretch in each direction.',
    source: MODEL,
  },
  mu: {
    title: 'Shear modulus μ',
    what: 'Resistance to simple shear (sliding the top edge sideways) at the chosen load angle.',
    why: 'Shear changes shape without changing area; it is where the two networks differ most.',
    how: 'μ = 2W / γ². Six-fold: √3k/4 at every angle. Four-fold: (k/2)·sin²2θ, zero along its rows.',
    source: MODEL,
  },
  C11: {
    title: 'Stretch modulus C₁₁',
    what: 'Resistance to stretching in x while the sides are held (uniaxial strain).',
    why: 'Normal stiffness in one direction; shows the four-fold network’s direction dependence.',
    how: 'C₁₁ = 2W / e². Six-fold: 3√3k/4 ≈ 1.30k. Four-fold: k along its rows, k/2 at 45°.',
    source: MODEL,
  },
  stress: {
    title: 'Stress (2-D)',
    what: 'Force per unit length of edge, in units of k (N/m if k is in N/m).',
    why: 'Stress ÷ strain gives the stiffness.',
    how: 'Stretch: C₁₁·ε. Area: K_A·(ΔA/A). Shear: μ·γ. Negative = compression.',
  },
  force: {
    title: 'Largest spring force',
    what: 'The biggest force in any drawn spring, in units of k·a.',
    why: 'Shows how load is shared: zero means the network deforms without loading any spring.',
    how: 'Spring force = k × change in spring length.',
  },
};
