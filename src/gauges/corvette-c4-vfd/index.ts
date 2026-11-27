import type { GaugeDefinition } from '../types';
import { meta } from './meta';
import { renderer } from './renderer';

export const corvetteC4VfdGauge: GaugeDefinition = {
  meta,
  renderer,
};

export { meta, renderer };
export default corvetteC4VfdGauge;
