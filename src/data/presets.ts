import type { LoadId } from '../models/loading';
import type { NetworkType } from '../models/network';

export interface LoadPreset {
  id: LoadId;
  icon: string;
  label: string;
  summary: string;
  kind: 'normal' | 'shear';
}

export const PRESETS: LoadPreset[] = [
  { id: 'stretch', icon: '↔️', label: 'Stretch', summary: 'Pull in x, sides held', kind: 'normal' },
  { id: 'area', icon: '⭕', label: 'Area stretch', summary: 'Pull equally in all directions', kind: 'normal' },
  { id: 'squeeze', icon: '🤏', label: 'Area squeeze', summary: 'Push equally from all sides', kind: 'normal' },
  { id: 'shear', icon: '↗️', label: 'Shear', summary: 'Slide the top edge sideways', kind: 'shear' },
];

export const NETWORKS: { id: NetworkType; label: string; dot: string; color: string }[] = [
  { id: 'six', label: 'Six-fold', dot: '#0071e3', color: '#0071e3' },
  { id: 'four', label: 'Four-fold', dot: '#30b0c7', color: '#30b0c7' },
];
export const COLOR: Record<NetworkType, string> = { six: '#0071e3', four: '#30b0c7' };
export const LABEL: Record<NetworkType, string> = { six: 'Six-fold', four: 'Four-fold' };

export interface SimState {
  network: NetworkType;
  load: LoadId;
  strain: number; // 0..0.2
  angle: number; // degrees 0..90
  missing: number; // 0..0.6
  compare: boolean;
}

export const DEFAULT_STATE: SimState = { network: 'six', load: 'shear', strain: 0.05, angle: 0, missing: 0, compare: false };
export const STRAIN_WARN = 0.1; // linear-spring limit  [P]
