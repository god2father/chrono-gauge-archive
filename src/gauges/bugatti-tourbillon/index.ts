import type { GaugeDefinition } from '../types';
import { bugattiTourbillonMeta } from './meta';
import { bugattiTourbillonRenderer } from './renderer';

export const bugattiTourbillonGauge: GaugeDefinition = {
  meta: bugattiTourbillonMeta,
  renderer: bugattiTourbillonRenderer,
};

export default bugattiTourbillonGauge;
