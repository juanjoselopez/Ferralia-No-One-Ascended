import type * as Phaser from 'phaser';
import figures from '../assets/figures.json';
import poses from '../assets/poses.json';
import rig from '../assets/rig.json';

const art: Record<string, number[]> = figures;
const sequence: Record<string, Record<string, string>> = {
  barnaby: { sit: 'rest0' },
  'barnaby-bare': { sit: 'barnaby-bare' },
  'ines-free': { run: 'dress8 dress9 dress10 dress11', sit: 'rest1', write: 'rest2' },
  'ines-wrap': { run: 'dress8 dress9 dress10 dress11', sit: 'rest3', write: 'rest2' },
  'brakk-free': { run: 'dress12 dress13 dress14 dress15' },
  'nela-rest': { run: 'stride4 stride5 stride6 stride7', doze: 'rest6' },
  'nilo-swim': { sit: 'nilo-swim' },
  spear: {
    stab: 'extra8 extra10 hit15', sweep: 'extra8 extra9 extra10 extra11', up: 'extra8 bound13 extra11',
    spin: 'extra8 extra11 bound15 extra10', dash: 'bound14', dive: 'bound12', wind: 'extra8',
  },
  maul: {
    swing: 'hit12 hit12 hit13 hit14 extra13', back: 'extra13 hit14 hit13 bound10 hit12',
    up: 'bound11 bound10 bound9', spin: 'hit12 bound10 bound11 hit13', dive: 'bound8',
  },
  chained: {
    idle: 'bound0', sit: 'bound2', kneel: 'bound1', slash: 'bound4 bound5 bound5 bound4',
    slash2: 'bound5 bound4 bound6 bound4', slash3: 'bound4 bound6 bound5 bound3', up: 'bound4 bound6 bound6',
    upslash: 'bound3 bound4 bound6', spin: 'bound6 bound4 bound5 bound3', dive: 'bound7',
    thrust: 'bound5', rise: 'bound3 bound4 bound6',
  },
  rook: {
    run: 'run0 run1 run2 run3 run4 run5 run6 run7',
    runshoot: 'extra0 extra1 extra2 extra3', jump: 'hit0', fall: 'hit2', hurt: 'hit3', wall: 'extra7',
    glide: 'air1', swing: 'air3', dive: 'air2', dash: 'extra12', swim: 'air4 air5 air5 air4',
    roll: 'air6 air7 extra14 air6', rise: 'hit10 extra15', kneel: 'hit10', sit: 'hit11',
    shoot: 'hit8 hit8', airshoot: 'extra4', shootup: 'hit9', hold: 'extra5', brace: 'extra5 hit10',
    slash: 'hit4 hit5 hit6 hit7', slash2: 'hit7 hit6 hit5 hit4', slash3: 'hit5 hit6 hit7 hit10',
    spin: 'hit4 hit6 hit7 hit5', upslash: 'hit7 extra6 hit5', thrust: 'hit15',
    hammer: 'hit12 hit13 hit14 extra13',
  },
  miri: {
    run: 'run8 run9 run10 run11 run12 run13 run14 run15', jump: 'air8', fall: 'air9',
    flyidle: 'air10', hack: 'air12', lever: 'air13', scared: 'air14', sign: 'miri air15 air15 miri',
  },
  'miri-hat': { run: 'dress0 dress1 dress2 dress3', jump: 'skill4', fall: 'skill5', hack: 'hathack', sign: 'miri-hat skill3 skill3 miri-hat', flyidle: 'skill0', lever: 'skill1', scared: 'skill2' },
  gowned: { run: 'dress4 dress5 dress6 dress7', jump: 'skill12', fall: 'skill13', sit: 'gownsit', sitsign: 'gownsit rest9 skill14 gownsit', sign: 'gowned skill15 gownsign gowned', flyidle: 'skill8', hack: 'skill9', lever: 'skill10', scared: 'skill11' },
  ines: { run: 'stride8 stride9 stride10 stride11', sit: 'rest1', write: 'rest2', jump: 'action1', fall: 'action1', stab: 'action2', wind: 'action1', throw: 'action3 action2' },
  brakk: { run: 'stride12 stride13 stride14 stride15', tired: 'rest7', jump: 'action5', charge: 'action4', wind: 'action6', slam: 'action6 action7' },
  vera: { run: 'action8 vera action8 action8', sign: 'rest12 rest13 rest12 vera' }, mabel: { run: 'action9 mabel action9 action9', call: 'rest14', leap: 'rest15', aim: 'action10', shoot: 'action10' },
  nico: { run: 'action11 nico action11 action11' }, pip: { run: 'stride0 stride1 stride2 stride3', read: 'action13' },
  nela: { run: 'stride4 stride5 stride6 stride7', doze: 'rest6', read: 'rest5', shovel: 'nela action15 action15 nela' },
};

// Los mecanismos, transformaciones y ataques de los jefes tienen geometría propia.
const special = new Set(['agua', 'grano', 'aire', 'tinta', 'nine', 'rootmother', 'harrow', 'corwen', 'lucanne', 'kade', 'volta', 'remache', 'marine']);
export const FIGURES = 2;
export const DENSITY = 3;

/** Las coordenadas del recorte están en píxeles de arte y las del anclaje en píxeles de juego. */
export function bindFigure(frame: Phaser.Textures.Frame, source: Phaser.Textures.TextureSource, box: number[]): boolean {
  const [id, action, number] = frame.name.split('/');
  if ((!art[id] && !sequence[id]) || !action || number === undefined || !/^\d+$/.test(number)) return false;
  if (special.has(id) && action !== 'idle') return false;
  if (['ball', 'roll', 'fallen', 'bare', 'open', 'shut', 'plant', 'plant2'].includes(action) && id !== 'rook') return false;
  const i = Number(number);
  const poses = sequence[id]?.[action]?.split(' ');
  if (!poses && action !== 'idle' && action !== 'doze') return false;
  const name = poses?.[i % poses.length] ?? (i >= 2 && i <= 4 ? id + '-inhale' : id);
  const rect = art[name] ?? art[id];
  if (!rect) return false;
  const [x, y, w, h, pivot, lift] = rect;
  const [, , , , , , width, height] = box;
  const feet = id === 'eco' ? Math.round(height / 2 + h / 2) : Math.round(height * 62 / 64);
  const bob = id === 'eco' ? [0, 1, 2, 2, 1, 0][i % 6] : action === 'flyidle' ? [0, 1, 2, 1][i % 4] : 0;
  frame.source = source;
  frame.sourceIndex = FIGURES;
  frame.setSize(w * DENSITY, h * DENSITY, x, y);
  frame.setTrim(width, height, Math.round(width / 2) - pivot, feet - h - lift - bob, w, h);
  return true;
}

/** Cada pose conserva la caja lógica y el origen del atlas común aunque cambie el recorte. */
export const POSES = 3;
const drawings: Record<string, number[]> = poses;
const moving: Record<string, number[]> = rig;
const firstRig = 1 + Math.max(...Object.values(drawings).map(rect => rect[4]));

export function bindPose(frame: Phaser.Textures.Frame, texture: Phaser.Textures.Texture, box: number[]): boolean {
  const drawing = drawings[frame.name];
  const rect = drawing ?? moving[frame.name];
  if (!rect) return false;
  const [x, y, w, h, page, dx, dy] = rect;
  const index = POSES + page + (drawing ? 0 : firstRig);
  const source = texture.source[index];
  if (!source) throw new Error(`Falta la hoja de ${frame.name}`);
  frame.source = source;
  frame.sourceIndex = index;
  frame.setSize(w * source.resolution, h * source.resolution, x, y);
  frame.setTrim(box[6], box[7], dx, dy, w, h);
  return true;
}
