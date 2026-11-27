import type { GaugeDefinition } from '../types';
import { paganiTourbillonMeta } from './meta';
import { paganiTourbillonRenderer } from './renderer';

export const paganiTourbillonGauge: GaugeDefinition = {
  meta: paganiTourbillonMeta,
  renderer: paganiTourbillonRenderer,
};

export default paganiTourbillonGauge;
