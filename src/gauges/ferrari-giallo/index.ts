import type { GaugeDefinition } from '../types';
import { ferrariGialloMeta } from './meta';
import { ferrariGialloRenderer } from './renderer';

export const ferrariGialloGauge: GaugeDefinition = {
  meta: ferrariGialloMeta,
  renderer: ferrariGialloRenderer,
};

export { ferrariGialloMeta, ferrariGialloRenderer };
export default ferrariGialloGauge;
