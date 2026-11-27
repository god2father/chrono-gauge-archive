import type { GaugeDefinition } from '../types';
import { toyotaAltezzaMeta } from './meta';
import { toyotaAltezzaRenderer } from './renderer';

export const toyotaAltezzaGauge: GaugeDefinition = {
  meta: toyotaAltezzaMeta,
  renderer: toyotaAltezzaRenderer,
};

export default toyotaAltezzaGauge;
