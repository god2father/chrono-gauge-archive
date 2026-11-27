import type { GaugeDefinition } from '../types';
import { meta } from './meta';
import { renderer } from './renderer';

export const astonMartinGauge: GaugeDefinition = {
  meta,
  renderer,
};

export { meta, renderer };
export default astonMartinGauge;
