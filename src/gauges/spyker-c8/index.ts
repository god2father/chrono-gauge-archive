import type { GaugeDefinition } from '../types';
import { spykerC8Meta } from './meta';
import { spykerC8Renderer } from './renderer';

export const spykerC8Gauge: GaugeDefinition = {
  meta: spykerC8Meta,
  renderer: spykerC8Renderer,
};

export default spykerC8Gauge;
