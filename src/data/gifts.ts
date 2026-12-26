/** En qué se convirtió cada cañón y dónde está. De cada uno hay dos posibilidades; el juego solo coloca la elegida. */
export interface GiftDef {
  cannon: 1 | 2 | 3 | 4;
  /** Suceso de la elección. */
  flag: string;
  room: string;
  x: number;
  y: number;
  frame: string;
  talk: string;
  /** Cuelga desde arriba en lugar de apoyarse. */
  hang?: boolean;
}

export const GIFTS: readonly GiftDef[] = [
  { cannon: 1, flag: 'cannon.bell', room: 'y_bell', x: 23, y: 21, frame: 'prop/gift/bell', talk: 'C9-keep-bell', hang: true },
  { cannon: 1, flag: 'cannon.pot', room: 's_square', x: 67, y: 22, frame: 'prop/gift/pot', talk: 'C9-keep-pot' },
  { cannon: 2, flag: 'cannon.rod', room: 'mi_square', x: 41.6, y: 19, frame: 'prop/gift/rod', talk: 'C9-keep-rod' },
  { cannon: 2, flag: 'cannon.stove', room: 'mi_ward', x: 46.4, y: 19, frame: 'prop/gift/stove', talk: 'C9-keep-stove' },
  { cannon: 3, flag: 'cannon.pump', room: 'g_inn', x: 59.4, y: 22, frame: 'prop/gift/pump', talk: 'C9-keep-pump' },
  { cannon: 3, flag: 'cannon.flue', room: 'n_square', x: 37.6, y: 22, frame: 'prop/gift/flue', talk: 'C9-keep-flue' },
  { cannon: 4, flag: 'cannon.swing', room: 'plaza', x: 72, y: 19, frame: 'prop/gift/swing', talk: 'C9-keep-swing' },
  { cannon: 4, flag: 'cannon.rail', room: 'e_pier', x: 71.4, y: 19, frame: 'prop/gift/rail', talk: 'C9-keep-rail' },
];
