import type { GaugeDefinition } from '../types';
import { hondaS2000Meta } from './meta';
import { hondaS2000Renderer } from './renderer';

export const hondaS2000Gauge: GaugeDefinition = {
  meta: hondaS2000Meta,
  renderer: hondaS2000Renderer,
};

export { hondaS2000Meta, hondaS2000Renderer };
export default hondaS2000Gauge;
