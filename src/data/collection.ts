/** Lo que se guarda en el cuaderno: objetos con historia, reliquias y grabaciones. */
import type { TextKey } from '../i18n';

export interface CollectionDef {
  /** Identificador del objeto recogido o del suceso que lo registra. */
  id: string;
  kind: 'relic' | 'record' | 'item';
  frame: string;
  name: TextKey;
  text: TextKey;
}

const record = (id: string, name: TextKey, text: TextKey): CollectionDef => ({ id, kind: 'record', frame: 'item/note/0', name, text });
const relic = (id: string, name: TextKey, text: TextKey): CollectionDef => ({ id, kind: 'relic', frame: 'item/relic/0', name, text });

export const COLLECTION: readonly CollectionDef[] = [
  relic('relic.1', 'relic.1', 'P-04.6'),
  relic('relic.2', 'relic.2', 'C1-relic.1'),
  relic('relic.3', 'relic.3', 'C1-relic.2'),
  relic('relic.4', 'relic.4', 'C2-relic.1'),
  relic('relic.5', 'relic.5', 'C2-relic.2'),
  relic('relic.6', 'relic.6', 'C2-relic.3'),
  relic('relic.7', 'relic.7', 'C2-relic.4'),
  relic('relic.8', 'relic.8', 'C2-relic.5'),
  relic('relic.9', 'relic.9', 'C3-relic.1'),
  relic('relic.10', 'relic.10', 'C3-relic.2'),
  relic('relic.11', 'relic.11', 'C3-relic.3'),
  relic('relic.12', 'relic.12', 'C3-relic.4'),
  relic('relic.13', 'relic.13', 'C4-relic.1'),
  relic('relic.14', 'relic.14', 'C4-relic.2'),
  relic('relic.15', 'relic.15', 'C4-relic.3'),
  relic('relic.16', 'relic.16', 'C5-relic.1'),
  relic('relic.17', 'relic.17', 'C5-relic.2'),
  relic('relic.18', 'relic.18', 'C5-relic.3'),
  relic('relic.19', 'relic.19', 'C6-relic.1'),
  relic('relic.20', 'relic.20', 'C6-relic.2'),
  relic('relic.21', 'relic.21', 'C6-relic.3'),
  record('P-10-memory-1', 'record.1', 'P-10.30'),
  record('P-10-memory-2', 'record.2', 'P-10.32'),
  record('P-10-memory-3', 'record.3', 'P-10.35'),
  record('C1-memory-1', 'record.4', 'C1-memory-1.1'),
  record('C1-memory-2', 'record.5', 'C1-memory-2.1'),
  record('C1-memory-3', 'record.6', 'C1-memory-3.2'),
  record('C2-memory-1', 'record.7', 'C2-memory-1.1'),
  record('C2-memory-2', 'record.8', 'C2-memory-2.1'),
  record('C2-memory-3', 'record.9', 'C2-memory-3.1'),
  record('C2-recall-wall', 'record.10', 'C2-recall-wall.1'),
  record('C3-memory-1', 'record.11', 'C3-memory-1.1'),
  record('C3-memory-2', 'record.12', 'C3-memory-2.1'),
  record('C3-memory-3', 'record.13', 'C3-memory-3.1'),
  record('C4-memory-1', 'record.14', 'C4-memory-1.1'),
  record('C5-memory-1', 'record.15', 'C5-memory-1.1'),
  record('C6-memory-1', 'record.16', 'C6-memory-1.1'),
  record('C6-memory-2', 'record.17', 'C6-memory-2.1'),
  record('C6-memory-3', 'record.18', 'C6-memory-3.2'),
  record('C6-memory-4', 'record.19', 'C6-memory-4.3'),
  { id: 'letter.1', kind: 'item', frame: 'item/mail/0', name: 'letter.1', text: 'letter.1.text' },
  { id: 'letter.2', kind: 'item', frame: 'item/mail/0', name: 'letter.2', text: 'letter.2.text' },
  { id: 'letter.3', kind: 'item', frame: 'item/mail/0', name: 'letter.3', text: 'letter.3.text' },
  { id: 'item.clock', kind: 'item', frame: 'item/clock/0', name: 'item.clock', text: 'item.clock.text' },
  { id: 'item.filter', kind: 'item', frame: 'item/filter/0', name: 'item.filter', text: 'item.filter.text' },
  { id: 'C1-olmo-doubt', kind: 'item', frame: 'item/lamp/0', name: 'item.lamp', text: 'item.lamp.text' },
  { id: 'badge.1', kind: 'item', frame: 'item/badge/0', name: 'badge.1', text: 'badge.1.text' },
  { id: 'badge.2', kind: 'item', frame: 'item/badge/0', name: 'badge.2', text: 'badge.2.text' },
  { id: 'badge.3', kind: 'item', frame: 'item/badge/0', name: 'badge.3', text: 'badge.3.text' },
  { id: 'item.mirror', kind: 'item', frame: 'item/mirror/0', name: 'item.mirror', text: 'item.mirror.text' },
  ...(['plate.1', 'plate.2', 'plate.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/plate/0', name: id, text: `${id}.text` })),
  ...(['report.1', 'report.2', 'report.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/report/0', name: id, text: `${id}.text` })),
  ...(['cloth.1', 'cloth.2', 'cloth.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/cloth/0', name: id, text: 'cloth.text' })),
  ...(['mark.1', 'mark.2', 'mark.3', 'mark.4', 'mark.5', 'mark.6'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/mark/0', name: id, text: `${id}.text` })),
  ...(['name.1', 'name.2'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/name/0', name: id, text: `${id}.text` })),
  ...(['part.1', 'part.2', 'part.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/part/0', name: id, text: `${id}.text` })),
  { id: 'item.photo', kind: 'item', frame: 'item/photo/0', name: 'item.photo', text: 'item.photo.text' },
  { id: 'item.ledger', kind: 'item', frame: 'item/ledger/0', name: 'item.ledger', text: 'item.ledger.text' },
  { id: 'C3-ramona-nela', kind: 'item', frame: 'item/mail/0', name: 'item.nela', text: 'item.nela.text' },
  { id: 'C4-envelope', kind: 'item', frame: 'item/mail/0', name: 'item.envelope', text: 'item.envelope.text' },
  ...(['card.1', 'card.2', 'card.3', 'card.4', 'card.5'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/card/0', name: id, text: `${id}.text` })),
  ...(['seed.1', 'seed.2', 'seed.3', 'seed.4'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/seed/0', name: 'seed.name', text: 'seed.text' })),
  ...(['helmet.1', 'helmet.2', 'helmet.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/helmet/0', name: id, text: `${id}.text` })),
  ...(['plank.1', 'plank.2', 'plank.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/wood/0', name: 'plank.name', text: 'plank.text' })),
  { id: 'item.tone', kind: 'item', frame: 'item/tone/0', name: 'item.tone', text: 'item.tone.text' },
  { id: 'C4-list', kind: 'item', frame: 'item/ledger/0', name: 'item.list', text: 'item.list.text' },
  { id: 'nodder.dead', kind: 'item', frame: 'item/valve/0', name: 'item.valve', text: 'item.valve.text' },
  { id: 'C5-leak-end', kind: 'item', frame: 'item/ledger/0', name: 'item.shift', text: 'item.shift.text' },
  ...(['tag.1', 'tag.2', 'tag.3', 'tag.4', 'tag.5', 'tag.6', 'tag.7', 'tag.8'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/tag/0', name: id, text: `${id}.text` })),
  ...(['crumb.1', 'crumb.2', 'crumb.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/crumb/0', name: 'crumb.name', text: 'crumb.text' })),
  { id: 'item.night', kind: 'item', frame: 'item/jar/0', name: 'item.night', text: 'item.night.text' },
  { id: 'C5-tita-3', kind: 'item', frame: 'item/bolt/0', name: 'item.bolt', text: 'item.bolt.text' },
  ...(['sign.1', 'sign.2', 'sign.3', 'sign.4'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/sign/0', name: id, text: `${id}.text` })),
  ...(['telltale.1', 'telltale.2', 'telltale.3', 'telltale.4', 'telltale.5'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/telltale/0', name: id, text: `${id}.text` })),
  ...(['hinge.1', 'hinge.2', 'hinge.3'] as const).map((id): CollectionDef => ({ id, kind: 'item', frame: 'item/hinge/0', name: id, text: 'hinge.text' })),
  { id: 'item.shard', kind: 'item', frame: 'item/shard/0', name: 'item.shard', text: 'item.shard.text' },
  { id: 'C6-vera-nela', kind: 'item', frame: 'item/cap/0', name: 'item.cap', text: 'item.cap.text' },
  { id: 'C6-rocco-3', kind: 'item', frame: 'item/bolt/0', name: 'item.felted', text: 'item.felted.text' },
];

export const collectionEntry = (id: string): CollectionDef | undefined => COLLECTION.find((entry) => entry.id === id);
