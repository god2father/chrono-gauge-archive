import type { GaugeDefinition } from '../types';
import { porsche911Meta } from './meta';
import { porsche911Renderer } from './renderer';

export const porsche911Gauge: GaugeDefinition = {
  meta: porsche911Meta,
  renderer: porsche911Renderer,
};

export default porsche911Gauge;
