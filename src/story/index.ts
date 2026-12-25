import type { GameScene } from '../scenes/game';
import { chaseStories } from './chase';
import { crestStories } from './crest';
import { cutStories } from './cut';
import { depthStories } from './depths';
import { endingStories } from './ending';
import { forgeStories } from './forge';
import { galleryStories } from './gallery';
import { garmStories } from './garm';
import { glassStories } from './glass';
import { groveStories } from './grove';
import { kilnStories } from './kilns';
import { manorStories } from './manor';
import { nineStories } from './nine';
import { pitStories } from './pit';
import { riverStories } from './riverbed';
import { salviaStories } from './salvia';
import { millStories } from './sawmill';
import { shaftStories } from './shafts';
import { sluiceStories } from './sluice';
import { spillStories } from './spill';
import { stationStories } from './station';
import { stumpStories } from './stumps';
import { towerStories } from './tower';
import { townStories } from './town';
import { undercityStories } from './undercity';
import { caveinStories } from './cavein';
import { veinStories } from './vein';
import { wardStories } from './ward';
import { wasteStories } from './waste';
import { yardStories } from './yard';

/** Sucesos de cada sala. Reciben la escena ya armada. */
export type Story = (game: GameScene) => void;

export const STORIES: Partial<Record<string, Story>> = { ...townStories, ...chaseStories, ...garmStories, ...depthStories, ...endingStories, ...undercityStories, ...stationStories, ...glassStories, ...wasteStories, ...forgeStories, ...towerStories, ...riverStories, ...salviaStories, ...galleryStories, ...sluiceStories, ...crestStories, ...stumpStories, ...millStories, ...groveStories, ...kilnStories, ...manorStories, ...spillStories, ...yardStories, ...wardStories, ...pitStories, ...cutStories, ...shaftStories, ...nineStories, ...caveinStories, ...veinStories };
