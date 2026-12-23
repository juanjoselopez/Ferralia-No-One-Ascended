import type { GameScene } from '../scenes/game';
import { chaseStories } from './chase';
import { ruinStories } from './ruins';
import { townStories } from './town';

/** Sucesos de cada sala. Reciben la escena ya armada. */
export type Story = (game: GameScene) => void;

export const STORIES: Partial<Record<string, Story>> = { ...townStories, ...chaseStories, ...ruinStories };
