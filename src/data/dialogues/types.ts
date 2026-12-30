/** Forma de una conversación. Las escenas llevan el código de docs/GUION.md. */
import type { TextKey } from '../../i18n';

export type Speaker =
  | 'rook' | 'miri' | 'unknown' | 'barnaby' | 'olmo' | 'lia' | 'neighbor' | 'worker'
  | 'traveler' | 'aldric' | 'varro' | 'tallyman' | 'drone' | 'garm' | 'voice' | 'eco' | 'pip' | 'rattigan' | 'tula' | 'moss' | 'sera' | 'dunia' | 'bruno' | 'pilgrim' | 'brakk' | 'ossia' | 'nadia'
  /** Alguien a quien todavía no se le ve la cara. */
  | 'shadow'
  | 'fermin' | 'beto' | 'amparo' | 'celia' | 'ramona' | 'tobias' | 'mateo' | 'soldier' | 'ines' | 'gully' | 'corwen'
  | 'tilo' | 'rufina' | 'yema' | 'pico' | 'hackett' | 'elia' | 'rootmother' | 'cardo'
  | 'candida' | 'gaspar' | 'tita' | 'mabel' | 'varga'
  | 'grit' | 'basalto' | 'vera' | 'timo' | 'rocco'
  | 'remedios' | 'nico' | 'sloth' | 'volunteer' | 'fango' | 'lucanne' | 'nine'
  | 'nela' | 'casimiro' | 'abel' | 'dominga' | 'salas' | 'volta' | 'kade' | 'switcher'
  | 'remache' | 'harrow' | 'marga' | 'nilo' | 'yara' | 'auditor' | 'ostrich' | 'gorilla' | 'toucan' | 'crab' | 'marine'
  | 'ofelia' | 'nemesio' | 'baltasar' | 'girl' | 'tinta' | 'counter' | 'agua' | 'grano' | 'aire' | 'simon' | 'rosalba' | 'julian'
  | 'sibyl' | 'cerberus' | 'argument' | 'sentinel' | 'siren' | 'operator' | 'child' | 'radio' | 'tomas'
  | 'hipolito' | 'eusebio' | 'perpetua' | 'stranger' | 'meridian'
  /** La máscara sin rayas: quien juega ya sabe quién es. Rook, no. */
  | 'masked'
  /** Voz grabada de un Hacedor; se distingue de quienes hablan en el presente. */
  | 'record';

/** Cara de los momentos que lo piden. Sin nada, la de siempre. */
export type Mood = 'smile' | 'laugh' | 'cry' | 'shy' | 'tender' | 'calm' | 'moved' | 'glad' | 'gowned' | 'crash' | 'fluster';

export interface Line {
  who: Speaker;
  text: TextKey;
  mood?: Mood;
}

export interface Choice {
  text: TextKey;
  /** Cambio en el vínculo con Miri. */
  bond?: number;
  flag?: string;
  reply: Line[];
}

export type Step = Line | { choices: Choice[] };

/** Un renglón con otra cara. */
export const feel = (who: Speaker, mood: Mood, text: TextKey): Line => ({ who, text, mood });
export const say = (who: Speaker, ...texts: TextKey[]): Line[] => texts.map((text) => ({ who, text }));
