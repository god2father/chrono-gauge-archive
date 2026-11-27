import type { GaugeDefinition } from '../types';
import { alfaCannocchialeMeta } from './meta';
import { alfaCannocchialeRenderer } from './renderer';

export const alfaCannocchialeGauge: GaugeDefinition = {
  meta: alfaCannocchialeMeta,
  renderer: alfaCannocchialeRenderer,
};

export { alfaCannocchialeMeta, alfaCannocchialeRenderer };
export default alfaCannocchialeGauge;
