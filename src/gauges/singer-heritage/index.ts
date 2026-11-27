import type { GaugeDefinition } from '../types';
import { singerHeritageMeta } from './meta';
import { singerHeritageRenderer } from './renderer';

export const singerHeritageGauge: GaugeDefinition = {
  meta: singerHeritageMeta,
  renderer: singerHeritageRenderer,
};

export default singerHeritageGauge;
