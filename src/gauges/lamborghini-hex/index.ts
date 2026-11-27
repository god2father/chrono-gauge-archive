import type { GaugeDefinition } from '../types';
import { lamborghiniHexMeta } from './meta';
import { lamborghiniHexRenderer } from './renderer';

export const lamborghiniHexGauge: GaugeDefinition = {
  meta: lamborghiniHexMeta,
  renderer: lamborghiniHexRenderer,
};

export { lamborghiniHexMeta, lamborghiniHexRenderer };
export default lamborghiniHexGauge;
