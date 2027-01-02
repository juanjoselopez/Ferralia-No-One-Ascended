/** Lo que Rook lleva en las manos entre una sala y otra. Lo anota la escena de los baldes; lo leen la brújula, los consejos y el modo desarrollador. */
import type * as Phaser from 'phaser';

const CARRY = 'bucket';

export const carrying = ({ registry }: { registry: Phaser.Data.DataManager }): boolean => registry.get(CARRY) === true;

export const carry = ({ registry }: { registry: Phaser.Data.DataManager }, on: boolean): void => void registry.set(CARRY, on);
