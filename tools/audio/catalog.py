"""Qué instrumentos lleva el juego, de dónde sale cada uno y cómo se recorta.

Fuentes, todas libres:
- FluidR3_GM, de Frank Wen (CC BY 3.0), en las notas sueltas de gleitz/midi-js-soundfonts.
- VCSL, de Versilian Studios (CC0): percusión de mano, metales y platillos.
- Virtuosity Drums, de Versilian Studios y Virtuosity (CC0): la batería.
"""

FLUID = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/{name}-mp3/{note}.mp3'
VCSL = 'https://raw.githubusercontent.com/sgossner/VCSL/master/'
KIT = 'https://raw.githubusercontent.com/sfzinstruments/virtuosity_drums/master/Samples/'

IDIO = VCSL + 'Idiophones/Struck%20Idiophones/'
MEMBRANE = VCSL + 'Membranophones/Struck%20Membranophones/'

# Notas: (nombre en FluidR3, primera nota, última, cada cuántos semitonos, segundos, ¿sostiene?)
# Las que sostienen llevan un tramo que se repite sin que se note; las demás suenan y se apagan.
PITCHED = {
    'piano': ('acoustic_grand_piano', 28, 88, 5, 2.4, False),
    'rhodes': ('electric_piano_1', 36, 84, 6, 2.2, False),
    'harpsi': ('harpsichord', 43, 84, 5, 1.6, False),
    'clavi': ('clavinet', 36, 72, 6, 0.9, False),
    'celesta': ('celesta', 60, 96, 6, 1.8, False),
    'musicbox': ('music_box', 60, 96, 6, 2.0, False),
    'glock': ('glockenspiel', 72, 96, 6, 1.6, False),
    'vibes': ('vibraphone', 53, 89, 6, 2.4, False),
    'marimba': ('marimba', 45, 84, 6, 0.9, False),
    'dulcimer': ('dulcimer', 40, 65, 5, 1.8, False),
    'tubular': ('tubular_bells', 53, 77, 6, 2.4, False),
    'harp': ('orchestral_harp', 36, 91, 5, 2.0, False),
    'nylon': ('acoustic_guitar_nylon', 40, 81, 4, 1.9, False),
    'steel': ('acoustic_guitar_steel', 40, 81, 4, 1.9, False),
    'clean': ('electric_guitar_clean', 40, 81, 5, 2.0, False),
    'muted': ('electric_guitar_muted', 38, 72, 5, 0.5, False),
    'dist': ('distortion_guitar', 38, 83, 5, 2.2, True),
    'over': ('overdriven_guitar', 50, 88, 5, 2.2, True),
    'koto': ('koto', 43, 69, 5, 1.4, False),
    'upright': ('acoustic_bass', 28, 55, 4, 1.4, False),
    'finger': ('electric_bass_finger', 28, 55, 4, 1.3, False),
    'pick': ('electric_bass_pick', 28, 60, 4, 1.1, False),
    'slap': ('slap_bass_1', 28, 60, 4, 0.9, False),
    'pizz': ('pizzicato_strings', 38, 84, 5, 0.8, False),
    'strings': ('string_ensemble_1', 36, 91, 5, 2.4, True),
    'tremolo': ('tremolo_strings', 38, 84, 6, 2.4, True),
    'violin': ('violin', 55, 93, 4, 2.4, True),
    'cello': ('cello', 36, 72, 4, 2.4, True),
    'contra': ('contrabass', 28, 52, 5, 2.4, True),
    'choir': ('choir_aahs', 48, 84, 5, 2.4, True),
    'voice': ('voice_oohs', 52, 88, 5, 2.4, True),
    'flute': ('flute', 60, 93, 4, 2.2, True),
    'recorder': ('recorder', 60, 91, 5, 2.0, True),
    'ocarina': ('ocarina', 60, 88, 5, 2.0, True),
    'shaku': ('shakuhachi', 55, 86, 5, 2.2, True),
    'oboe': ('oboe', 58, 88, 4, 2.2, True),
    'english': ('english_horn', 52, 79, 5, 2.2, True),
    'clarinet': ('clarinet', 50, 86, 5, 2.2, True),
    'bassoon': ('bassoon', 34, 67, 5, 2.0, True),
    'horn': ('french_horn', 41, 76, 5, 2.2, True),
    'harmon': ('muted_trumpet', 55, 84, 5, 1.6, True),
    'brass': ('brass_section', 43, 79, 5, 1.6, True),
    'trombone': ('trombone', 36, 65, 5, 1.8, True),
    'accordion': ('accordion', 53, 88, 5, 2.0, True),
    'harmonica': ('harmonica', 60, 86, 5, 2.0, True),
    'reed': ('reed_organ', 43, 79, 6, 2.0, True),
    'saw': ('lead_2_sawtooth', 48, 88, 6, 1.6, True),
    'halo': ('pad_7_halo', 48, 79, 6, 2.6, True),
    'warm': ('pad_2_warm', 41, 77, 6, 2.6, True),
    'timpani': ('timpani', 40, 62, 5, 1.8, False),
}

# Golpes: segundos y mezcla de micrófonos (dirección, volumen). `punch` suma cuerpo y pegada.
def _kit(folder, name, **mics):
    return [(f'{KIT}{mic}/{folder}/{mic}_{name}.flac', level) for mic, level in mics.items()]

HITS = {
    'kick': (0.42, _kit('kick', 'kick_snoff_vl4_rr1', kickmic=1.0, oh=0.25), 2.2),
    'thud': (0.5, _kit('kick', 'kick_snoff_vl2_rr2', kickmic=1.0, oh=0.5), 0.6),
    'snare': (0.42, _kit('snare', 'snare_center_vl30', snaremic=1.0, oh=0.6, room=0.4), 1.8),
    'ghost': (0.22, _kit('snare', 'snare_center_vl10', snaremic=1.0, oh=0.5), 0.5),
    'rim': (0.25, _kit('snare', 'snare_crossstick_vl12', snaremic=1.0, oh=0.6), 0.5),
    'hat': (0.16, _kit('hh', 'hh_closed_vl3_rr1', oh=1.0), 0.4),
    'hat2': (0.16, _kit('hh', 'hh_closed_vl2_rr3', oh=1.0), 0.4),
    'open': (0.7, _kit('hh', 'hh_open_vl3_rr1', oh=1.0), 0.4),
    'pedal': (0.2, _kit('hh', 'hh_pedal_vl2_rr1', oh=1.0), 0.2),
    'ride': (1.4, _kit('ride', 'ride_ride_vl2_rr1', oh=1.0), 0.2),
    'crash': (2.6, _kit('crash', 'crash_crash_vl3_rr1', oh=1.0, room=0.5), 0.5),
    'tomhi': (0.7, _kit('htom', 'htom_center_vl13', mid=0.8, oh=1.0), 1.4),
    'tomlo': (0.9, _kit('ltom', 'ltom_center_vl13', mid=0.8, oh=1.0), 1.4),
    'clap': (0.35, [(IDIO + 'Claps/Clap_rr1.wav', 1.0), (IDIO + 'Claps/Clap_rr4.wav', 0.8)], 0.4),
    'tamb': (0.4, [(IDIO + 'Tambourine%201/Tamb1_Hit_v2_rr1_Mid.wav', 1.0)], 0),
    'jingle': (0.3, [(IDIO + 'Tambourine%201/Tamb1_Shake_rr1_Mid.wav', 1.0)], 0),
    'shake': (0.22, [(IDIO + 'Shaker,%20Small/Mid_ShakerHighFaster_Down_rr1.wav', 1.0)], 0),
    'wood': (0.25, [(IDIO + 'Woodblock/wood_click_f_rr1.wav', 1.0)], 0),
    'log': (0.6, [(IDIO + 'Slit%20Drum/LogDrumLo_MedM_v2_rr1_Sum.wav', 1.0)], 0.3),
    'log2': (0.6, [(IDIO + 'Slit%20Drum/LogDrumHi_MedM_v2_rr1_Sum.wav', 1.0)], 0.3),
    'triangle': (1.8, [(IDIO + 'Triangles/Triangle1_Hit_v1_rr1_Mid.wav', 1.0)], 0),
    'finger': (1.8, [(IDIO + 'Finger%20Cymbals/Fing_Cymb.wav', 1.0)], 0),
    'anvil': (1.1, [(IDIO + 'Anvil/Anvil_Hit1_v3_rr1_Mid.wav', 1.0)], 0.6),
    'brake': (0.8, [(IDIO + 'Brake%20Drum/BrakeDrum1_Hammer_v2_rr1_Mid.wav', 1.0)], 0.4),
    'chain': (0.6, [(IDIO + 'Ratchet/Ratchet1_Crank_rr1_Mid.wav', 1.0)], 0),
    'splash': (1.8, [(IDIO + 'Suspended%20Cymbal%201/susCymb1_hit_mp1.wav', 1.0)], 0),
    'bowed': (3.4, [(IDIO + 'Suspended%20Cymbal%201/susCymb1_bow_13.wav', 1.0)], 0),
    'chimes': (2.6, [(IDIO + 'Mark%20Trees/Legacy/windchimes_desc1.wav', 1.0)], 0),
    'taiko': (1.5, [(MEMBRANE + 'Bass%20Drum%202/bassdrum_hit_ff.wav', 1.0)], 1.2),
    'drum': (1.2, [(MEMBRANE + 'Bass%20Drum%202/bassdrum_hit_mp1.wav', 1.0)], 0.5),
    'frame': (0.9, [(MEMBRANE + 'Frame%20Drum/HDrumL_Hit_v3_rr1_Sum.wav', 1.0)], 0.4),
    'framedead': (0.4, [(MEMBRANE + 'Frame%20Drum/HDrumL_HitMuted_v2_rr1_Sum.wav', 1.0)], 0.2),
    'dum': (0.6, [(MEMBRANE + 'Darbuka/Darbuka_1_hit_vl2_rr1.wav', 1.0)], 0.3),
    'tek': (0.3, [(MEMBRANE + 'Darbuka/Darbuka_3_hit_vl2_rr1.wav', 1.0)], 0.2),
    'ka': (0.3, [(MEMBRANE + 'Darbuka/Darbuka_4_hit_vl1_rr1.wav', 1.0)], 0.2),
}
