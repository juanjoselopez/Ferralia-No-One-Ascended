/** Conversaciones del capítulo 12. Se generan desde tools/script/chapter12.txt con tools/script/build.py. */
import { feel, say, type Step } from './types';

export const AURELIA: Record<string, Step[]> = {
  'C12-eve-1': [
    ...say('barnaby', 'C12-eve-1.1'),
    ...say('rook', 'C12-eve-1.2'),
    ...say('barnaby', 'C12-eve-1.3'),
    ...say('ines', 'C12-eve-1.4'),
    ...say('barnaby', 'C12-eve-1.5'),
    ...say('barnaby', 'C12-eve-1.6'),
  ],
  'C12-eve-2': [
    ...say('pip', 'C12-eve-2.1'),
    ...say('rook', 'C12-eve-2.2'),
    ...say('pip', 'C12-eve-2.3'),
    ...say('rook', 'C12-eve-2.4'),
    ...say('pip', 'C12-eve-2.5'),
  ],
  'C12-hipolito-1': [
    ...say('hipolito', 'C12-hipolito-1.1'),
    ...say('rook', 'C12-hipolito-1.2'),
    ...say('hipolito', 'C12-hipolito-1.3'),
    ...say('rook', 'C12-hipolito-1.4'),
    ...say('hipolito', 'C12-hipolito-1.5'),
  ],
  'C12-hipolito-2': [
    ...say('hipolito', 'C12-hipolito-2.1'),
  ],
  'C12-hipolito-3': [
    ...say('hipolito', 'C12-hipolito-3.1'),
  ],
  'C12-stop': [
    ...say('hipolito', 'C12-stop.1'),
    ...say('rook', 'C12-stop.2'),
    ...say('eco', 'C12-stop.3'),
  ],
  'C12-hall': [
    ...say('rook', 'C12-hall.1'),
    ...say('eco', 'C12-hall.2'),
    ...say('sibyl', 'C12-hall.3'),
    ...say('rook', 'C12-hall.4'),
    ...say('sibyl', 'C12-hall.5'),
  ],
  'C12-share': [
    ...say('rook', 'C12-share.1'),
    ...say('sibyl', 'C12-share.2'),
    ...say('rook', 'C12-share.3'),
    ...say('sibyl', 'C12-share.4'),
  ],
  'C12-door-second': [
    ...say('eco', 'C12-door-second.1'),
    ...say('rook', 'C12-door-second.2'),
    ...say('eco', 'C12-door-second.3'),
  ],
  'C12-01': [
    ...say('pip', 'C12-01.1'),
    ...say('nela', 'C12-01.2'),
    ...say('ines', 'C12-01.3'),
    ...say('brakk', 'C12-01.4'),
    ...say('rook', 'C12-01.5'),
  ],
  'C12-hedge': [
    ...say('eco', 'C12-hedge.1'),
    ...say('rook', 'C12-hedge.2'),
    ...say('eco', 'C12-hedge.3'),
  ],
  'C12-hedge-end': [
    ...say('rook', 'C12-hedge-end.1'),
    ...say('eco', 'C12-hedge-end.2'),
    ...say('rook', 'C12-hedge-end.3'),
    ...say('eco', 'C12-hedge-end.4'),
    ...say('rook', 'C12-hedge-end.5'),
  ],
  'C12-auditor': [
    ...say('rook', 'C12-auditor.1'),
    ...say('ines', 'C12-auditor.2'),
    ...say('ines', 'C12-auditor.3'),
    ...say('auditor', 'C12-auditor.4'),
    ...say('ines', 'C12-auditor.5'),
    ...say('auditor', 'C12-auditor.6'),
    ...say('ines', 'C12-auditor.7'),
  ],
  'C12-sheets': [
    ...say('ines', 'C12-sheets.1'),
    ...say('rook', 'C12-sheets.2'),
    ...say('ines', 'C12-sheets.3'),
    ...say('ines', 'C12-sheets.4'),
  ],
  'C12-index': [
    ...say('eco', 'C12-index.1'),
    ...say('rook', 'C12-index.2'),
    ...say('eco', 'C12-index.3'),
  ],
  'C12-index-end': [
    ...say('rook', 'C12-index-end.1'),
    ...say('eco', 'C12-index-end.2'),
  ],
  'C12-counter': [
    ...say('counter', 'C12-counter.1'),
    ...say('rook', 'C12-counter.2'),
    ...say('counter', 'C12-counter.3'),
    ...say('counter', 'C12-counter.4'),
    ...say('rook', 'C12-counter.5'),
    ...say('counter', 'C12-counter.6'),
    ...say('rook', 'C12-counter.7'),
    ...say('counter', 'C12-counter.8'),
  ],
  'C12-eusebio-1': [
    ...say('eusebio', 'C12-eusebio-1.1'),
    ...say('rook', 'C12-eusebio-1.2'),
    ...say('eusebio', 'C12-eusebio-1.3'),
    ...say('eusebio', 'C12-eusebio-1.4'),
  ],
  'C12-lid': [
    ...say('eusebio', 'C12-lid.1'),
    ...say('eusebio', 'C12-lid.2'),
    ...say('rook', 'C12-lid.3'),
    ...say('eusebio', 'C12-lid.4'),
    ...say('eco', 'C12-lid.5'),
    ...say('rook', 'C12-lid.6'),
  ],
  'C12-eusebio-2': [
    ...say('eusebio', 'C12-eusebio-2.1'),
  ],
  'C12-euse': [
    ...say('eusebio', 'C12-euse.1'),
  ],
  'C12-eusebio-4': [
    ...say('eusebio', 'C12-eusebio-4.1'),
    ...say('rook', 'C12-eusebio-4.2'),
    ...say('eusebio', 'C12-eusebio-4.3'),
    ...say('rook', 'C12-eusebio-4.4'),
  ],
  'C12-eusebio-5': [
    ...say('eusebio', 'C12-eusebio-5.1'),
  ],
  'C12-china': [
    ...say('eusebio', 'C12-china.1'),
    ...say('rook', 'C12-china.2'),
    ...say('eusebio', 'C12-china.3'),
    ...say('eco', 'C12-china.4'),
  ],
  'C12-china-end': [
    ...say('eusebio', 'C12-china-end.1'),
    ...say('rook', 'C12-china-end.2'),
  ],
  'C12-cloak': [
    ...say('eco', 'C12-cloak.1'),
    ...say('rook', 'C12-cloak.2'),
    ...say('eco', 'C12-cloak.3'),
    ...say('rook', 'C12-cloak.4'),
  ],
  'C12-board': [
    ...say('meridian', 'C12-board.1'),
    ...say('rook', 'C12-board.2'),
    ...say('meridian', 'C12-board.3'),
    ...say('eco', 'C12-board.4'),
  ],
  'C12-board-end': [
    ...say('rook', 'C12-board-end.1'),
    ...say('eco', 'C12-board-end.2'),
  ],
  'C12-perpetua-1': [
    ...say('perpetua', 'C12-perpetua-1.1'),
    ...say('rook', 'C12-perpetua-1.2'),
    ...say('perpetua', 'C12-perpetua-1.3'),
  ],
  'C12-perpetua-2': [
    ...say('perpetua', 'C12-perpetua-2.1'),
  ],
  'C12-perpetua-3': [
    ...say('perpetua', 'C12-perpetua-3.1'),
    ...say('perpetua', 'C12-perpetua-3.2'),
    ...say('rook', 'C12-perpetua-3.3'),
    ...say('perpetua', 'C12-perpetua-3.4'),
  ],
  'C12-envelope-1': [
    ...say('eco', 'C12-envelope-1.1'),
    ...say('rook', 'C12-envelope-1.2'),
  ],
  'C12-envelope-2': [
    ...say('rook', 'C12-envelope-2.1'),
    ...say('eco', 'C12-envelope-2.2'),
  ],
  'C12-envelope-3': [
    ...say('rook', 'C12-envelope-3.1'),
    ...say('eco', 'C12-envelope-3.2'),
  ],
  'C12-envelope-4': [
    ...say('rook', 'C12-envelope-4.1'),
    ...say('eco', 'C12-envelope-4.2'),
  ],
  'C12-relic': [
    ...say('rook', 'C12-relic.1'),
    ...say('rook', 'C12-relic.2'),
    ...say('rook', 'C12-relic.3'),
  ],
  'C12-mr-1': [
    ...say('miri', 'C12-mr-1.1'),
    ...say('miri', 'C12-mr-1.2'),
  ],
  'C12-mr-2': [
    ...say('miri', 'C12-mr-2.1'),
  ],
  'C12-mr-3': [
    ...say('miri', 'C12-mr-3.1'),
    ...say('miri', 'C12-mr-3.2'),
  ],
  'C12-mr-4': [
    ...say('miri', 'C12-mr-4.1'),
    ...say('miri', 'C12-mr-4.2'),
  ],
  'C12-mr-5': [
    ...say('miri', 'C12-mr-5.1'),
    ...say('miri', 'C12-mr-5.2'),
    ...say('miri', 'C12-mr-5.3'),
  ],
  'C12-mr-6': [
    ...say('miri', 'C12-mr-6.1'),
  ],
  'C12-ans-1': [
    ...say('neighbor', 'C12-ans-1.1'),
  ],
  'C12-ans-2': [
    ...say('dunia', 'C12-ans-2.1'),
  ],
  'C12-ans-3': [
    ...say('celia', 'C12-ans-3.1'),
  ],
  'C12-ans-4': [
    ...say('rufina', 'C12-ans-4.1'),
  ],
  'C12-ans-5': [
    ...say('candida', 'C12-ans-5.1'),
  ],
  'C12-ans-6': [
    ...say('timo', 'C12-ans-6.1'),
  ],
  'C12-ans-7': [
    ...say('remedios', 'C12-ans-7.1'),
  ],
  'C12-ans-8': [
    ...say('nela', 'C12-ans-8.1'),
  ],
  'C12-ans-9': [
    ...say('marga', 'C12-ans-9.1'),
  ],
  'C12-plus-1': [
    ...say('olmo', 'C12-plus-1.1'),
  ],
  'C12-plus-2': [
    ...say('bruno', 'C12-plus-2.1'),
  ],
  'C12-plus-3': [
    ...say('mateo', 'C12-plus-3.1'),
  ],
  'C12-plus-4': [
    ...say('tilo', 'C12-plus-4.1'),
  ],
  'C12-plus-5': [
    ...say('gaspar', 'C12-plus-5.1'),
  ],
  'C12-plus-6': [
    ...say('basalto', 'C12-plus-6.1'),
  ],
  'C12-plus-7': [
    ...say('nico', 'C12-plus-7.1'),
  ],
  'C12-plus-8': [
    ...say('salas', 'C12-plus-8.1'),
  ],
  'C12-plus-9': [
    ...say('remache', 'C12-plus-9.1'),
  ],
  'C12-ans-all': [
    ...say('pip', 'C12-ans-all.1'),
    ...say('rook', 'C12-ans-all.2'),
    ...say('pip', 'C12-ans-all.3'),
  ],
  'C12-open': [
    ...say('eco', 'C12-open.1'),
    ...say('rook', 'C12-open.2'),
  ],
  'C12-maps': [
    ...say('eco', 'C12-maps.1'),
    ...say('rook', 'C12-maps.2'),
  ],
  'C12-02': [
    ...say('varro', 'C12-02.1'),
    ...say('rook', 'C12-02.2'),
    ...say('varro', 'C12-02.3'),
    ...say('varro', 'C12-02.4'),
    ...say('rook', 'C12-02.5'),
  ],
  'C12-02-two': [
    ...say('varro', 'C12-02-two.1'),
  ],
  'C12-02-three': [
    ...say('varro', 'C12-02-three.1'),
  ],
  'C12-sum-1': [
    ...say('varro', 'C12-sum-1.1'),
  ],
  'C12-sum-2': [
    ...say('varro', 'C12-sum-2.1'),
  ],
  'C12-sum-3': [
    ...say('varro', 'C12-sum-3.1'),
  ],
  'C12-sum-4': [
    ...say('varro', 'C12-sum-4.1'),
  ],
  'C12-02-end': [
    ...say('varro', 'C12-02-end.1'),
    ...say('rook', 'C12-02-end.2'),
  ],
  'C12-drawer': [
    ...say('rook', 'C12-drawer.1'),
    ...say('eco', 'C12-drawer.2'),
    ...say('rook', 'C12-drawer.3'),
  ],
  'C12-03': [
    ...say('meridian', 'C12-03.1'),
    ...say('rook', 'C12-03.2'),
    ...say('meridian', 'C12-03.3'),
    ...say('sibyl', 'C12-03.4'),
    ...say('meridian', 'C12-03.5'),
    ...say('sibyl', 'C12-03.6'),
  ],
  'C12-cannon-0': [
    ...say('meridian', 'C12-cannon-0.1'),
  ],
  'C12-cannon-1': [
    ...say('meridian', 'C12-cannon-1.1'),
  ],
  'C12-03-two': [
    ...say('meridian', 'C12-03-two.1'),
    ...say('sibyl', 'C12-03-two.2'),
    ...say('eco', 'C12-03-two.3'),
  ],
  'C12-03-three': [
    ...say('meridian', 'C12-03-three.1'),
    ...say('rook', 'C12-03-three.2'),
  ],
  'C12-03-eco': [
    ...say('sibyl', 'C12-03-eco.1'),
    ...say('eco', 'C12-03-eco.2'),
    ...say('sibyl', 'C12-03-eco.3'),
    ...say('eco', 'C12-03-eco.4'),
  ],
  'C12-roll-1': [
    ...say('eco', 'C12-roll-1.1'),
    ...say('neighbor', 'C12-roll-1.2'),
  ],
  'C12-roll-2': [
    ...say('eco', 'C12-roll-2.1'),
    ...say('dunia', 'C12-roll-2.2'),
  ],
  'C12-roll-3': [
    ...say('eco', 'C12-roll-3.1'),
    ...say('celia', 'C12-roll-3.2'),
  ],
  'C12-roll-4': [
    ...say('eco', 'C12-roll-4.1'),
    ...say('rufina', 'C12-roll-4.2'),
  ],
  'C12-roll-5': [
    ...say('eco', 'C12-roll-5.1'),
    ...say('candida', 'C12-roll-5.2'),
  ],
  'C12-roll-6': [
    ...say('eco', 'C12-roll-6.1'),
    ...say('timo', 'C12-roll-6.2'),
  ],
  'C12-roll-7': [
    ...say('eco', 'C12-roll-7.1'),
    ...say('remedios', 'C12-roll-7.2'),
  ],
  'C12-roll-8': [
    ...say('eco', 'C12-roll-8.1'),
    ...say('nela', 'C12-roll-8.2'),
  ],
  'C12-03-end': [
    ...say('meridian', 'C12-03-end.1'),
    ...say('sibyl', 'C12-03-end.2'),
  ],
  'C12-dark': [
    ...say('eco', 'C12-dark.1'),
    ...say('rook', 'C12-dark.2'),
    ...say('eco', 'C12-dark.3'),
    ...say('rook', 'C12-dark.4'),
  ],
  'C12-dark-1': [
    ...say('eco', 'C12-dark-1.1'),
  ],
  'C12-dark-2': [
    ...say('rook', 'C12-dark-2.1'),
  ],
  'C12-04': [
    ...say('rook', 'C12-04.1'),
    feel('miri', 'cry', 'C12-04.2'),
    feel('rook', 'moved', 'C12-04.3'),
  ],
  'C12-04-breath': [
    feel('rook', 'calm', 'C12-04-breath.1'),
    feel('miri', 'calm', 'C12-04-breath.2'),
    feel('rook', 'calm', 'C12-04-breath.3'),
    feel('miri', 'tender', 'C12-04-breath.4'),
    feel('rook', 'calm', 'C12-04-breath.5'),
  ],
  'C12-04-town': [
    feel('miri', 'tender', 'C12-04-town.1'),
    ...say('rook', 'C12-04-town.2'),
    feel('miri', 'cry', 'C12-04-town.3'),
    ...say('rook', 'C12-04-town.4'),
    feel('miri', 'calm', 'C12-04-town.5'),
  ],
  'C12-04-night': [
    ...say('miri', 'C12-04-night.1'),
    feel('miri', 'smile', 'C12-04-night.2'),
    ...say('miri', 'C12-04-night.3'),
    ...say('miri', 'C12-04-night.4'),
    ...say('rook', 'C12-04-night.5'),
    feel('miri', 'tender', 'C12-04-night.6'),
  ],
  'C12-04-room': [
    ...say('miri', 'C12-04-room.1'),
    ...say('miri', 'C12-04-room.2'),
    ...say('rook', 'C12-04-room.3'),
    feel('miri', 'tender', 'C12-04-room.4'),
    ...say('miri', 'C12-04-room.5'),
    ...say('rook', 'C12-04-room.6'),
    feel('miri', 'laugh', 'C12-04-room.7'),
  ],
  'C12-04-mail': [
    ...say('miri', 'C12-04-mail.1'),
    ...say('rook', 'C12-04-mail.2'),
    feel('miri', 'tender', 'C12-04-mail.3'),
    feel('rook', 'moved', 'C12-04-mail.4'),
  ],
  'C12-04-radio': [
    ...say('miri', 'C12-04-radio.1'),
    ...say('rook', 'C12-04-radio.2'),
    ...say('rook', 'C12-04-radio.3'),
    ...say('miri', 'C12-04-radio.4'),
    feel('rook', 'calm', 'C12-04-radio.5'),
    feel('miri', 'cry', 'C12-04-radio.6'),
    ...say('rook', 'C12-04-radio.7'),
  ],
  'C12-04-sign': [
    feel('miri', 'smile', 'C12-04-sign.1'),
    ...say('rook', 'C12-04-sign.2'),
    feel('miri', 'shy', 'C12-04-sign.3'),
  ],
  'C12-04-key': [
    ...say('rook', 'C12-04-key.1'),
    ...say('miri', 'C12-04-key.2'),
    ...say('rook', 'C12-04-key.3'),
  ],
  'C12-04-pack': [
    ...say('rook', 'C12-04-pack.1'),
    ...say('miri', 'C12-04-pack.2'),
    ...say('rook', 'C12-04-pack.3'),
  ],
  'C12-04-go': [
    ...say('miri', 'C12-04-go.1'),
    ...say('rook', 'C12-04-go.2'),
    feel('miri', 'tender', 'C12-04-go.3'),
  ],
  'C12-05': [
    ...say('aldric', 'C12-05.1'),
    ...say('miri', 'C12-05.2'),
    ...say('aldric', 'C12-05.3'),
    ...say('miri', 'C12-05.4'),
  ],
  'C12-05-b': [
    ...say('aldric', 'C12-05-b.1'),
    ...say('rook', 'C12-05-b.2'),
  ],
  'C12-05-cold': [
    ...say('aldric', 'C12-05-cold.1'),
    ...say('aldric', 'C12-05-cold.2'),
    ...say('rook', 'C12-05-cold.3'),
    ...say('aldric', 'C12-05-cold.4'),
    ...say('miri', 'C12-05-cold.5'),
    ...say('aldric', 'C12-05-cold.6'),
  ],
  'C12-05-mother': [
    ...say('miri', 'C12-05-mother.1'),
    ...say('aldric', 'C12-05-mother.2'),
    ...say('aldric', 'C12-05-mother.3'),
    ...say('miri', 'C12-05-mother.4'),
    ...say('aldric', 'C12-05-mother.5'),
    ...say('aldric', 'C12-05-mother.6'),
  ],
  'C12-05-letter': [
    ...say('aldric', 'C12-05-letter.1'),
  ],
  'C12-05-reports': [
    ...say('rook', 'C12-05-reports.1'),
    ...say('aldric', 'C12-05-reports.2'),
  ],
  'C12-05-lid': [
    ...say('miri', 'C12-05-lid.1'),
    ...say('aldric', 'C12-05-lid.2'),
    ...say('miri', 'C12-05-lid.3'),
  ],
  'C12-05-gun': [
    ...say('aldric', 'C12-05-gun.1'),
  ],
  'C12-05-shield': [
    ...say('miri', 'C12-05-shield.1'),
    ...say('aldric', 'C12-05-shield.2'),
    ...say('miri', 'C12-05-shield.3'),
    ...say('miri', 'C12-05-shield.4'),
    ...say('miri', 'C12-05-shield.5'),
    ...say('miri', 'C12-05-shield.6'),
  ],
  'C12-05-quiet': [
    ...say('aldric', 'C12-05-quiet.1'),
  ],
  'C12-05-hold-1': [
    ...say('miri', 'C12-05-hold-1.1'),
    ...say('miri', 'C12-05-hold-1.2'),
    ...say('aldric', 'C12-05-hold-1.3'),
    ...say('miri', 'C12-05-hold-1.4'),
  ],
  'C12-05-hold-lid': [
    ...say('miri', 'C12-05-hold-lid.1'),
    ...say('aldric', 'C12-05-hold-lid.2'),
    ...say('miri', 'C12-05-hold-lid.3'),
  ],
  'C12-05-hold-2': [
    ...say('aldric', 'C12-05-hold-2.1'),
    ...say('aldric', 'C12-05-hold-2.2'),
    ...say('aldric', 'C12-05-hold-2.3'),
    ...say('miri', 'C12-05-hold-2.4'),
  ],
  'C12-fa-1': [
    ...say('miri', 'C12-fa-1.1'),
    ...say('miri', 'C12-fa-1.2'),
    ...say('rook', 'C12-fa-1.3'),
    ...say('miri', 'C12-fa-1.4'),
  ],
  'C12-fa-1b': [
    ...say('miri', 'C12-fa-1b.1'),
  ],
  'C12-fa-2': [
    ...say('lia', 'C12-fa-2.1'),
    ...say('rook', 'C12-fa-2.2'),
    ...say('lia', 'C12-fa-2.3'),
  ],
  'C12-fa-mother': [
    ...say('barnaby', 'C12-fa-mother.1'),
    ...say('ines', 'C12-fa-mother.2'),
    ...say('barnaby', 'C12-fa-mother.3'),
  ],
  'C12-fa-olmo': [
    ...say('olmo', 'C12-fa-olmo.1'),
  ],
  'C12-fa-vecina': [
    ...say('neighbor', 'C12-fa-vecina.1'),
  ],
  'C12-fa-3': [
    ...say('rook', 'C12-fa-3.1'),
  ],
  'C12-fb-1': [
    ...say('aldric', 'C12-fb-1.1'),
    ...say('rook', 'C12-fb-1.2'),
    ...say('rook', 'C12-fb-1.3'),
    ...say('aldric', 'C12-fb-1.4'),
    ...say('miri', 'C12-fb-1.5'),
  ],
  'C12-fb-2': [
    ...say('aldric', 'C12-fb-2.1'),
  ],
  'C12-fb-read-1': [
    ...say('aldric', 'C12-fb-read-1.1'),
  ],
  'C12-fb-read-2': [
    ...say('aldric', 'C12-fb-read-2.1'),
  ],
  'C12-fb-read-3': [
    ...say('aldric', 'C12-fb-read-3.1'),
  ],
  'C12-fb-vecina': [
    ...say('neighbor', 'C12-fb-vecina.1'),
  ],
  'C12-fb-worker': [
    ...say('worker', 'C12-fb-worker.1'),
  ],
  'C12-fb-mother': [
    ...say('barnaby', 'C12-fb-mother.1'),
    ...say('ines', 'C12-fb-mother.2'),
    ...say('barnaby', 'C12-fb-mother.3'),
  ],
  'C12-fb-2b': [
    ...say('olmo', 'C12-fb-2b.1'),
    ...say('lia', 'C12-fb-2b.2'),
  ],
  'C12-fb-3': [
    ...say('brakk', 'C12-fb-3.1'),
  ],
  'C12-fb-3b': [
    ...say('sibyl', 'C12-fb-3b.1'),
    ...say('aldric', 'C12-fb-3b.2'),
    ...say('sibyl', 'C12-fb-3b.3'),
  ],
  'C12-fb-varro': [
    ...say('nela', 'C12-fb-varro.1'),
    ...say('rook', 'C12-fb-varro.2'),
    ...say('nela', 'C12-fb-varro.3'),
  ],
  'C12-fb-counter': [
    ...say('counter', 'C12-fb-counter.1'),
  ],
  'C12-fb-4a': [
    ...say('miri', 'C12-fb-4a.1'),
    ...say('rook', 'C12-fb-4a.2'),
    feel('miri', 'smile', 'C12-fb-4a.3'),
    ...say('eco', 'C12-fb-4a.4'),
    ...say('eco', 'C12-fb-4a.5'),
  ],
  'C12-fb-4sky': [
    feel('miri', 'smile', 'C12-fb-4sky.1'),
    ...say('miri', 'C12-fb-4sky.2'),
    ...say('miri', 'C12-fb-4sky.3'),
    ...say('miri', 'C12-fb-4sky.4'),
    ...say('rook', 'C12-fb-4sky.5'),
    feel('miri', 'laugh', 'C12-fb-4sky.6'),
  ],
  'C12-fb-4boots': [
    ...say('miri', 'C12-fb-4boots.1'),
    feel('miri', 'tender', 'C12-fb-4boots.2'),
    ...say('rook', 'C12-fb-4boots.3'),
    feel('rook', 'calm', 'C12-fb-4boots.4'),
  ],
  'C12-fb-4sign': [
    feel('miri', 'shy', 'C12-fb-4sign.1'),
    ...say('rook', 'C12-fb-4sign.2'),
    feel('miri', 'smile', 'C12-fb-4sign.3'),
    ...say('rook', 'C12-fb-4sign.4'),
    feel('miri', 'tender', 'C12-fb-4sign.5'),
    ...say('rook', 'C12-fb-4sign.6'),
    feel('miri', 'tender', 'C12-fb-4sign.7'),
    feel('rook', 'moved', 'C12-fb-4sign.8'),
    feel('rook', 'calm', 'C12-fb-4sign.9'),
  ],
  'C12-fb-4': [
    feel('miri', 'cry', 'C12-fb-4.1'),
    ...say('rook', 'C12-fb-4.2'),
    feel('miri', 'tender', 'C12-fb-4.3'),
    feel('rook', 'calm', 'C12-fb-4.4'),
  ],
  'C12-fb-4b': [
    feel('miri', 'shy', 'C12-fb-4b.1'),
    ...say('rook', 'C12-fb-4b.2'),
    feel('miri', 'shy', 'C12-fb-4b.3'),
  ],
  'C12-fb-4d': [
    feel('miri', 'smile', 'C12-fb-4d.1'),
    feel('rook', 'glad', 'C12-fb-4d.2'),
    feel('miri', 'smile', 'C12-fb-4d.3'),
    feel('rook', 'calm', 'C12-fb-4d.4'),
    feel('miri', 'laugh', 'C12-fb-4d.5'),
    feel('rook', 'glad', 'C12-fb-4d.6'),
  ],
  'C12-fb-4c': [
    feel('miri', 'smile', 'C12-fb-4c.1'),
    feel('rook', 'calm', 'C12-fb-4c.2'),
  ],
  'C12-end': [
    ...say('sibyl', 'C12-end.1'),
    ...say('sibyl', 'C12-end.2'),
    ...say('sibyl', 'C12-end.3'),
    ...say('sibyl', 'C12-end.4'),
    ...say('sibyl', 'C12-end.5'),
  ],
  'C12-end-tenth': [
    ...say('sibyl', 'C12-end-tenth.1'),
    ...say('sibyl', 'C12-end-tenth.2'),
  ],
  'C12-end-door': [
    ...say('voice', 'C12-end-door.1'),
    ...say('stranger', 'C12-end-door.2'),
    ...say('sibyl', 'C12-end-door.3'),
  ],
  'C12-end-dawn': [
    ...say('stranger', 'C12-end-dawn.1'),
  ],
  'C12-end-rust': [
    ...say('stranger', 'C12-end-rust.1'),
  ],
  'C12-end-last': [
    ...say('stranger', 'C12-end-last.1'),
    ...say('sibyl', 'C12-end-last.2'),
  ],
  'C12-again': [
    ...say('eco', 'C12-again.1'),
    ...say('rook', 'C12-again.2'),
    ...say('eco', 'C12-again.3'),
  ],
  'C12-last-1': [
    ...say('olmo', 'C12-last-1.1'),
  ],
  'C12-last-2': [
    ...say('dunia', 'C12-last-2.1'),
  ],
  'C12-last-3': [
    ...say('celia', 'C12-last-3.1'),
  ],
  'C12-last-4': [
    ...say('rufina', 'C12-last-4.1'),
  ],
  'C12-last-5': [
    ...say('candida', 'C12-last-5.1'),
  ],
  'C12-last-6': [
    ...say('vera', 'C12-last-6.1'),
  ],
  'C12-last-7': [
    ...say('remedios', 'C12-last-7.1'),
  ],
  'C12-last-8': [
    ...say('nela', 'C12-last-8.1'),
  ],
  'C12-last-9': [
    ...say('marga', 'C12-last-9.1'),
  ],
};
