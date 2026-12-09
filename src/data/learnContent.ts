import type { LoadId } from '../models/loading';
import type { NetworkType } from '../models/network';

export interface Lesson {
  id: string;
  title: string;
  lead: string;
  icon: string;
  diagram: { network: NetworkType; load: LoadId; strain: number; angle: number; missing: number; caption: string };
  paragraphs: string[];
  callout: { title: string; text: string };
  takeaways: string[];
  /** deep-link query for "Try it in the Simulation" */
  tryIt: string;
  source: string;
}

const EXAM = 'BME 6303 Take Home Exam 2, Q6 (network drawings); all numbers derived by the MESH LAB model.';

export const LESSONS: Lesson[] = [
  {
    id: 'networks',
    icon: '🕸️',
    title: 'Protein networks as springs',
    lead: 'Proteins bound to a cell membrane can link into a flat 2-D network. A simple way to model it: nodes joined by springs.',
    diagram: { network: 'six', load: 'area', strain: 0, angle: 0, missing: 0, caption: 'Unloaded six-fold network: nodes (proteins) and springs (links).' },
    paragraphs: [
      'In the exam drawing each protein is a circle (a node) and each link between proteins is a coiled spring. MESH LAB draws the same thing with dots and straight lines.',
      'Every spring here is identical: it has a rest length a and a stiffness k, so the force it carries is k times how much it is stretched or shortened. Nodes are free pivots, so springs can rotate around them without resistance.',
      'The only difference between the two networks is connectivity: how many springs meet at each node. Six-fold networks have six, four-fold networks have four.',
    ],
    callout: {
      title: 'Structure → function',
      text: 'Because the springs are identical, any difference in how the two networks resist loads comes purely from how they are connected.',
    },
    takeaways: ['Node = protein, spring = link between proteins.', 'All springs share the same k and a.', 'Connectivity (6 vs 4 springs per node) is the only difference.'],
    tryIt: 'preset=area&strain=0&compare=1',
    source: EXAM,
  },
  {
    id: 'loading',
    icon: '📐',
    title: 'Stiffness under normal and shear loading',
    lead: 'A 2-D sheet can be pulled (normal loading) or slid sideways (shear). Each has its own stiffness.',
    diagram: { network: 'six', load: 'shear', strain: 0.08, angle: 0, missing: 0, caption: 'Simple shear: the top edge slides right, the bottom edge left.' },
    paragraphs: [
      'Normal loading pulls or pushes on the edges. In MESH LAB, "Stretch" pulls in one direction (stiffness C₁₁) and "Area stretch / squeeze" changes the area equally in all directions (area modulus K_A).',
      'Shear loading slides one edge past the other. It changes the shape of the patch without changing its area. Its stiffness is the shear modulus μ.',
      'Stiffness is stress divided by strain. In 2-D, stress is force per unit length of edge, so stiffness has the same units as k (N/m). The model reads each stiffness from the energy stored in the springs: more stored energy for the same strain means a stiffer network.',
    ],
    callout: { title: 'Structure → function', text: 'A network only resists a deformation if that deformation forces some springs to change length.' },
    takeaways: ['Normal: K_A (all directions) and C₁₁ (one direction).', 'Shear changes shape, not area: modulus μ.', 'Stiffness = stress ÷ strain, read from stored spring energy.'],
    tryIt: 'preset=shear&strain=8',
    source: EXAM,
  },
  {
    id: 'six-fold',
    icon: '🔺',
    title: 'Six-fold networks: triangles',
    lead: 'Six springs per node make a mesh of triangles, and a triangle cannot change shape unless a side changes length.',
    diagram: { network: 'six', load: 'shear', strain: 0.08, angle: 30, missing: 0, caption: 'Six-fold network in shear at 30°: every triangle must stretch or shorten a side.' },
    paragraphs: [
      'Any deformation of a triangle, stretching, squeezing or skewing, changes at least one of its side lengths. So every load stretches or shortens springs, and the network pushes back.',
      'The model gives K_A = √3k/2 ≈ 0.866 k, C₁₁ = 3√3k/4 ≈ 1.299 k and μ = √3k/4 ≈ 0.433 k. These are the same at every load angle: the six-fold network is isotropic.',
      'The springs point in three directions, 60° apart. That spread is enough to resist loads from any direction equally.',
    ],
    callout: { title: 'Structure → function', text: 'Triangulation makes the network rigid in shear and the same in every direction.' },
    takeaways: ['Triangles are rigid shapes.', 'μ ≈ 0.433 k and K_A ≈ 0.866 k.', 'Same stiffness at every angle (isotropic).'],
    tryIt: 'network=six&preset=shear&angle=30',
    source: EXAM,
  },
  {
    id: 'four-fold',
    icon: '🟦',
    title: 'Four-fold networks: squares',
    lead: 'Four springs per node make squares, and a square can fold into a rhombus without any spring changing length.',
    diagram: { network: 'four', load: 'shear', strain: 0.08, angle: 0, missing: 0, caption: 'Four-fold network in shear along its rows: squares tilt into rhombi, no spring stretches.' },
    paragraphs: [
      'When the shear runs along the spring rows, each square tilts into a rhombus. The springs only rotate about the nodes, so none is stretched and the network stores no energy: its shear modulus is zero. This is called a floppy mode.',
      'Turn the load to 45° and the shear now stretches one diagonal direction and shortens the other, which does load the springs: μ = (k/2)·sin²2θ, up to 0.5 k at 45°.',
      'Normal stiffness is direction-dependent too: C₁₁ is k along the rows but only k/2 at 45°. The area modulus is k/2 at every angle.',
    ],
    callout: { title: 'Structure → function', text: 'Squares give stiffness only along their springs; between them there is a soft direction, and in shear the network is unstable.' },
    takeaways: ['Squares can fold with no spring stretched (floppy mode).', 'μ = 0 along the rows, 0.5 k at 45°.', 'Strongly direction-dependent (anisotropic).'],
    tryIt: 'network=four&preset=shear&angle=0',
    source: EXAM,
  },
  {
    id: 'missing',
    icon: '✂️',
    title: 'Missing links',
    lead: 'Real networks have breaks. Removing springs at random shows how robust each connectivity is.',
    diagram: { network: 'four', load: 'area', strain: 0.05, angle: 0, missing: 0.2, caption: 'Four-fold network, 20% links missing: whole rows stop carrying load (heat map off).' },
    paragraphs: [
      'In a square network the load travels along straight rows of springs. One missing spring breaks the whole row, so stiffness drops very fast: about 74% of the area stiffness is gone with 10% of links missing on the 12 × 12 patch, and it falls further on larger patches.',
      'In a six-fold network, the load can detour around a gap through neighbouring triangles. It keeps about 71% of its area stiffness at 10% missing and only becomes floppy somewhere between 30% and 40% missing.',
      'These numbers come from averaging 5 random patterns of missing springs in the model, so they are model results, not measurements.',
    ],
    callout: { title: 'Structure → function', text: 'Extra connectivity gives redundancy: triangulated networks tolerate defects that would disable a square network.' },
    takeaways: ['Four-fold: one break unloads a whole row.', 'Six-fold: load reroutes around gaps.', 'Six-fold stays rigid until roughly a third of links are gone.'],
    tryIt: 'preset=area&missing=20&compare=1',
    source: EXAM,
  },
  {
    id: 'answer',
    icon: '✅',
    title: 'Answer: relative stiffness',
    lead: 'Putting it together: how six-fold and four-fold networks compare under 2-D normal and shear loading.',
    diagram: { network: 'four', load: 'shear', strain: 0.08, angle: 0, missing: 0, caption: 'Same shear, same springs: the four-fold network offers no resistance along its rows.' },
    paragraphs: [
      'Normal loading: both networks resist it, but with identical springs the six-fold network is about 1.7× stiffer in area loading (K_A = 0.87 k vs 0.50 k) and 1.3× stiffer in stretch along the rows (C₁₁ = 1.30 k vs 1.00 k). The six-fold value is the same in every direction; the four-fold stretch stiffness falls to 0.5 k at 45°.',
      'Shear loading: the six-fold network has a finite shear modulus, μ = 0.43 k, at every angle, because a triangle cannot change shape without stretching a spring. The four-fold network has zero shear stiffness when the shear runs along its spring rows (its squares fold into rhombi) and at most 0.5 k at 45°. Its shear response is unstable and strongly direction-dependent.',
      'Per spring, the two networks carry the same area stiffness (0.25 k) and the same shear stiffness averaged over all directions. So the six-fold advantage is not just "more springs": it is triangulated geometry, which removes the soft (floppy) shear direction, makes the network isotropic, and tolerates missing links far better.',
    ],
    callout: {
      title: 'In one sentence',
      text: 'Six-fold networks are stiffer in normal loading and, crucially, rigid and isotropic in shear; four-fold networks are anisotropic and floppy in shear unless something extra (cross-links or angle stiffness at the nodes) is added.',
    },
    takeaways: ['Normal: six-fold ≈ 1.7× stiffer (area), isotropic.', 'Shear: six-fold μ ≈ 0.43 k; four-fold μ = 0 along its rows.', 'The advantage comes from triangulation, not just spring count.'],
    tryIt: 'preset=shear&compare=1',
    source: EXAM,
  },
];
