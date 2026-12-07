/* music_config.js — Language-neutral musical rules & accompaniment presets ( ZERO Hangul ) */
(function (global) {
  'use strict';

  // 5 supported parent Harmonic Minor keys (MIDI root in octave 3/4)
  const HARMONIC_MINOR_KEYS = {
    Am: { rootMidi: 57, label: 'A' },
    Dm: { rootMidi: 62, label: 'D' },
    Em: { rootMidi: 64, label: 'E' },
    Gm: { rootMidi: 55, label: 'G' },
    Cm: { rootMidi: 60, label: 'C' }
  };

  // 7 Modes of Harmonic Minor (raisedDegreePos follows 7 -> 6 -> 5 -> 4 -> 3 -> 2 -> 1 rule)
  // chordOffsets: semitone arrays relative to the MODE's own root for copyright-free procedural piano comping
  const HARMONIC_MINOR_MODES = [
    {
      num: 1,
      id: 'hm_1_harmonic_minor',
      parentChurchId: 'aeolian',
      raisedDegreePos: 7,        // 7th note raised (#7)
      raisedIndex: 6,
      semitones: [0, 2, 3, 5, 7, 8, 11],
      groove: 'bossa',
      bpm: 104,
      vampLabels: ['im(maj7)', 'ivm7', 'V7(b9)', 'im(maj7)'],
      vampVoicings: [
        [0, 3, 7, 11],           // im(maj7)
        [5, 8, 12, 15],          // ivm7
        [7, 11, 14, 17, 20],     // V7(b9)
        [0, 3, 7, 11]            // im(maj7)
      ]
    },
    {
      num: 2,
      id: 'hm_2_locrian_nat6',
      parentChurchId: 'locrian',
      raisedDegreePos: 6,        // 6th note raised (nat 6)
      raisedIndex: 5,
      semitones: [0, 1, 3, 5, 6, 9, 10],
      groove: 'swing_med',
      bpm: 112,
      vampLabels: ['iim7(b5)', 'iim7(b5)', 'V7(b9)', 'iim7(b5)'],
      vampVoicings: [
        [0, 3, 6, 10],           // m7(b5) with nat6 melody color
        [0, 3, 6, 9, 10],        // m7(b5,13)
        [5, 9, 12, 15, 18],      // V7(b9) relative
        [0, 3, 6, 10]
      ]
    },
    {
      num: 3,
      id: 'hm_3_ionian_sharp5',
      parentChurchId: 'ionian',
      raisedDegreePos: 5,        // 5th note raised (#5)
      raisedIndex: 4,
      semitones: [0, 2, 4, 5, 8, 9, 11],
      groove: 'jazz_waltz',      // 3/4 feel or floating 4/4
      bpm: 96,
      vampLabels: ['Imaj7(#5)', 'iim7', 'III7', 'Imaj7(#5)'],
      vampVoicings: [
        [0, 4, 8, 11],           // maj7(#5)
        [2, 5, 9, 12],           // m7
        [4, 8, 11, 14],          // V7 of relative minor
        [0, 4, 8, 11]
      ]
    },
    {
      num: 4,
      id: 'hm_4_dorian_sharp4',
      parentChurchId: 'dorian',
      raisedDegreePos: 4,        // 4th note raised (#4)
      raisedIndex: 3,
      semitones: [0, 2, 3, 6, 7, 9, 10],
      groove: 'gypsy_funk',
      bpm: 108,
      vampLabels: ['im7', 'II7', 'im6', 'im7'],
      vampVoicings: [
        [0, 3, 7, 10],           // im7
        [2, 6, 9, 12],           // II7 (highlighting #4)
        [0, 3, 7, 9],            // im6
        [0, 3, 7, 10]
      ]
    },
    {
      num: 5,
      id: 'hm_5_phrygian_dominant',
      parentChurchId: 'phrygian',
      raisedDegreePos: 3,        // 3rd note raised (nat 3)
      raisedIndex: 2,
      semitones: [0, 1, 4, 5, 7, 8, 10],
      groove: 'latin_phrygian',
      bpm: 106,
      vampLabels: ['I7(b9)', 'bIImaj7', 'I7(b9)', 'I7(b9)'],
      vampVoicings: [
        [0, 4, 7, 10, 13],       // 7(b9)
        [1, 5, 8, 12],           // bIImaj7
        [0, 4, 7, 10, 13],
        [0, 4, 7, 10]
      ]
    },
    {
      num: 6,
      id: 'hm_6_lydian_sharp2',
      parentChurchId: 'lydian',
      raisedDegreePos: 2,        // 2nd note raised (#2)
      raisedIndex: 1,
      semitones: [0, 3, 4, 6, 7, 9, 11],
      groove: 'cinematic_arp',
      bpm: 88,
      vampLabels: ['Imaj7(#11)', 'VII7', 'Imaj7(#11)', 'Imaj7'],
      vampVoicings: [
        [0, 4, 7, 11, 18],       // maj7(#11)
        [-1, 3, 6, 9],           // VII7
        [0, 4, 7, 11, 15],       // maj7(#9/#2 color)
        [0, 4, 7, 11]
      ]
    },
    {
      num: 7,
      id: 'hm_7_ultra_locrian',
      parentChurchId: 'locrian',
      raisedDegreePos: 1,        // 1st position raised (root shift -> bb7 intervals)
      raisedIndex: 0,
      characteristicIndices: [0, 6], // root & bb7 (9 semitones)
      semitones: [0, 1, 3, 4, 6, 8, 9],
      groove: 'swing_up',
      bpm: 124,
      vampLabels: ['idim7', 'bIIm(maj7)', 'idim7', 'bIIm(maj7)'],
      vampVoicings: [
        [0, 3, 6, 9],            // dim7 (bb7 = 9 semitones)
        [1, 4, 8, 12],           // resolves half-step up to minor tonic
        [0, 3, 6, 9],
        [1, 4, 8, 12]
      ]
    }
  ];

  // 16-step drum grids (1 bar = 16 sixteenth notes; values 0..1 velocity)
  const MODE_DRUM_PATTERNS = {
    bossa: {
      kick:  [0.8,0,0,0.6, 0,0,0,0, 0.8,0,0,0.6, 0,0,0,0],
      rim:   [0.7,0,0,0.7, 0,0,0.7,0, 0,0,0.7,0, 0,0.7,0,0],
      hihat: [0.4,0,0.3,0, 0.4,0,0.3,0, 0.4,0,0.3,0, 0.4,0,0.3,0]
    },
    swing_med: {
      kick:  [0.6,0,0,0, 0,0,0,0, 0.5,0,0,0, 0,0,0,0],
      ride:  [0.8,0,0,0, 0.7,0,0,0.5, 0.8,0,0,0, 0.7,0,0,0.5],
      hihat: [0,0,0,0, 0.7,0,0,0, 0,0,0,0, 0.7,0,0,0]
    },
    jazz_waltz: { // 12-step grid (3/4)
      steps: 12,
      kick:  [0.7,0,0,0, 0,0,0,0, 0,0,0,0],
      ride:  [0.8,0,0,0, 0.6,0,0.4,0, 0.6,0,0,0],
      hihat: [0,0,0,0, 0.6,0,0,0, 0,0,0,0]
    },
    gypsy_funk: {
      kick:  [0.9,0,0,0, 0,0,0.7,0, 0,0,0.8,0, 0,0,0,0],
      snare: [0,0,0,0, 0.8,0,0,0.3, 0,0,0,0, 0.8,0,0,0],
      hihat: [0.5,0,0.4,0, 0.5,0,0.4,0, 0.5,0,0.4,0, 0.5,0,0.4,0]
    },
    latin_phrygian: {
      kick:  [0.8,0,0,0, 0,0,0.7,0, 0.8,0,0,0, 0,0,0.6,0],
      rim:   [0.8,0,0,0.7, 0,0,0.8,0, 0,0,0.7,0, 0.8,0,0,0],
      hihat: [0.4,0.2,0.4,0.2, 0.4,0.2,0.4,0.2, 0.4,0.2,0.4,0.2, 0.4,0.2,0.4,0.2]
    },
    cinematic_arp: {
      kick:  [0.7,0,0,0, 0,0,0,0, 0,0,0.5,0, 0,0,0,0],
      ride:  [0.5,0,0,0, 0.4,0,0,0, 0.5,0,0,0, 0.4,0,0,0],
      hihat: [0,0,0.3,0, 0,0,0.3,0, 0,0,0.3,0, 0,0,0.3,0]
    },
    swing_up: {
      kick:  [0.5,0,0,0, 0,0,0,0, 0.5,0,0,0, 0,0,0.4,0],
      ride:  [0.9,0,0,0, 0.7,0,0,0.6, 0.9,0,0,0, 0.7,0,0,0.6],
      hihat: [0,0,0,0, 0.8,0,0,0, 0,0,0,0, 0.8,0,0,0]
    }
  };

  // Coaching & calibration thresholds
  const PITCH_COACH_CONFIG = {
    centFlatWarnThreshold: -16,     // mean <= -16c triggers breath-support tip
    centSharpWarnThreshold: 16,     // mean >= +16c triggers throat-release tip
    minVoicedFramesForTip: 25,      // minimum frames before showing habit feedback
    featureNoteSustainMs: 360,      // >= 360ms hold on raised note triggers amber wave
    calibrationDurationMs: 3000     // 3-second comfortable vowel baseline
  };

  // Daily 5-min beginner-friendly warmup preset route
  const DAILY_WARMUP_STEPS = [
    { step: 1, cardId: 'scale',  preset: { pattern: 'mia', level: 'beginner' } },
    { step: 2, cardId: 'pitch',  preset: { mode: 'match',  level: 'beginner' } },
    { step: 3, cardId: 'rhythm', preset: { meter: '4/4',   level: 'beginner' } }
  ];

  global.KVL_MUSIC_CONFIG = {
    HARMONIC_MINOR_KEYS,
    HARMONIC_MINOR_MODES,
    MODE_DRUM_PATTERNS,
    PITCH_COACH_CONFIG,
    DAILY_WARMUP_STEPS
  };
})(window);
