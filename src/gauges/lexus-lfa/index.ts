import type { GaugeDefinition } from '../types';
import { lexusLfaMeta } from './meta';
import { lexusLfaRenderer } from './renderer';

export const lexusLfaGauge: GaugeDefinition = {
  meta: lexusLfaMeta,
  renderer: lexusLfaRenderer,
};

export { lexusLfaMeta, lexusLfaRenderer };
export default lexusLfaGauge;
