/** Todas las partituras. Cómo se escriben está en arrange.ts. */
import type { MusicId } from '../../../core/types';
import type { Score } from '../arrange';
import { forge, glass, inn, mirrors, office, sewer, trench } from './desert';
import { dread, rival } from './fights';
import { felt, geode, listen, quarry, shaft, vein } from './quarry';
import { calm, hothouse, lab, marsh, mean, still } from './verdin';
import { burn, candle, pit, tank, tar, ward } from './refinery';
import { dry, flag, foreman, hull, hull2, hull3, hull4, stand, standafter, strand, weld } from './shipyard';
import { cage, coil, crown, grid, line, noon, shift } from './stormcage';
import { boss, chamber, chase, dump, festival, miri } from './town';
import { title } from './title';
import { drowned, gallery, harbor, river, sluice } from './water';
import { kiln, knot, manor, mill, song, stumps, woods } from './woods';

export const SCORES: Record<Exclude<MusicId, 'none'>, Score> = {
  title, dump, festival, chase, boss, rival, dread, miri, chamber, sewer, glass, mirrors, trench, forge, office, inn, river, harbor, gallery, drowned, sluice,
  stumps, knot, song, mill, woods, kiln, manor, tar, candle, tank, ward, burn, pit, quarry, felt, shaft, geode, listen, vein, marsh, mean, hothouse, lab, calm, still, line, noon, grid, coil, cage, crown, shift, strand, stand, standafter, dry, weld, hull, hull2, hull3, hull4, flag, foreman,
};
