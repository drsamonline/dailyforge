// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import type { Action } from '../schema'

/** Strength pillar — 9 tasks, three per difficulty. */
export const STRENGTH_ACTIONS: readonly Action[] = [
  {
    id: 'strength-wall-pushup',
    pillar: 'strength',
    difficulty: 'easy',
    domain: 'physical',
    format: 'checklist',
    title: 'Wall push-ups',
    instructions: 'Two sets of eight push-ups against a wall.',
    steps: [
      'Stand an arm’s length from a wall, hands at shoulder height.',
      'Keep your body in one straight line from heels to head.',
      'Bend the elbows to bring your chest to the wall, then press away.',
      'Do eight slow repetitions, rest 30 seconds, then eight more.',
    ],
    durationSec: 120,
    whyItWorks:
      'Pushing at a shallow angle loads the chest and triceps with very little joint stress.',
    citation:
      'ACSM, 2009, Medicine & Science in Sports & Exercise — Progression models in resistance training for healthy adults',
    seatedVariant:
      'Seated wall press: sit facing a wall or table edge, press both palms forward until the elbows straighten, and hold for a second; eight slow presses, two sets.',
  },
  {
    id: 'strength-sit-to-stand',
    pillar: 'strength',
    difficulty: 'easy',
    domain: 'physical',
    format: 'checklist',
    title: 'Sit-to-stand',
    instructions: 'Eight controlled stands from a chair, twice.',
    steps: [
      'Sit on the front half of a sturdy chair, feet under your knees.',
      'Lean forward slightly and stand without using your hands.',
      'Sit down slowly, taking three seconds to lower.',
      'Do eight repetitions, rest 30 seconds, then eight more.',
    ],
    durationSec: 120,
    whyItWorks:
      'Sit-to-stand trains the legs in the pattern you use dozens of times a day.',
    citation:
      'Ogasawara et al., 2013, European Journal of Applied Physiology — Low-load bench press training to fatigue',
    seatedVariant: 'This task starts and ends in a chair.',
  },
  {
    id: 'strength-calf-raise',
    pillar: 'strength',
    difficulty: 'easy',
    domain: 'physical',
    format: 'checklist',
    title: 'Calf raises',
    instructions: 'Fifteen slow heel raises, twice, holding a counter for balance.',
    steps: [
      'Stand with fingertips on a counter for balance.',
      'Rise onto the balls of your feet over two seconds.',
      'Lower slowly over three seconds until the heels touch down.',
      'Do fifteen repetitions, rest 30 seconds, then fifteen more.',
    ],
    durationSec: 120,
    whyItWorks:
      'Calf strength supports walking, balance and ankle stability, and needs no equipment.',
    citation:
      'Hébert-Losier et al., 2017, Physical Therapy in Sport — Calf strength and injury risk',
    seatedVariant:
      'Seated heel raises: keep the toes down and lift both heels slowly, then lower over three seconds; fifteen raises, two sets.',
  },
  {
    id: 'strength-incline-pushup',
    pillar: 'strength',
    difficulty: 'medium',
    domain: 'physical',
    format: 'checklist',
    title: 'Incline push-ups',
    instructions: 'Three sets of eight push-ups with hands on a table or step.',
    steps: [
      'Place your hands on a table edge, slightly wider than your shoulders.',
      'Keep hips level and body straight — no sagging.',
      'Lower your chest to the edge, then press back up.',
      'Do eight repetitions, rest 45 seconds, repeat for three sets.',
    ],
    durationSec: 240,
    whyItWorks:
      'Raising the hands lowers the load enough to build pressing strength with clean form.',
    citation:
      'ACSM, 2009, Medicine & Science in Sports & Exercise — Progression models in resistance training for healthy adults',
    seatedVariant:
      'Seated press: place both hands on the chair seat beside you and press down to lift your weight slightly; eight presses, three sets.',
  },
  {
    id: 'strength-squat',
    pillar: 'strength',
    difficulty: 'medium',
    domain: 'physical',
    format: 'checklist',
    title: 'Bodyweight squats',
    instructions: 'Twelve slow squats, twice, with a chair behind you for safety.',
    steps: [
      'Stand with feet shoulder-width apart, toes slightly out.',
      'Sit back and down as if reaching for a chair, chest lifted.',
      'Go as low as comfortable, then push through the whole foot to stand.',
      'Do twelve repetitions, rest 45 seconds, then twelve more.',
    ],
    durationSec: 240,
    whyItWorks:
      'Squatting loads the largest muscles in the body and trains the sit-to-stand pattern.',
    citation:
      'Schoenfeld, 2010, Journal of Strength and Conditioning Research — The mechanisms of muscle hypertrophy',
    seatedVariant:
      'Seated knee extensions: sit tall and slowly straighten one knee, hold for two seconds, then lower; twelve per side, two rounds. Add a light ankle weight only if it stays comfortable.',
  },
  {
    id: 'strength-glute-bridge',
    pillar: 'strength',
    difficulty: 'medium',
    domain: 'physical',
    format: 'timer',
    title: 'Glute bridge hold',
    instructions: 'Hold a glute bridge for 30 seconds, three times.',
    steps: [
      'Lie on your back, knees bent, feet flat and hip-width apart.',
      'Squeeze the glutes and lift the hips until knees, hips and shoulders line up.',
      'Hold 30 seconds, breathing steadily — do not arch the lower back.',
      'Lower, rest 20 seconds, repeat for three holds.',
    ],
    durationSec: 180,
    whyItWorks:
      'A bridge hold builds hip-extension endurance that protects the lower back.',
    citation:
      'Ekstrom et al., 2007, Journal of Orthopaedic & Sports Physical Therapy — EMG analysis of core exercises',
    seatedVariant: 'Seated version: squeeze the glutes for 10 seconds, eight times.',
  },
  {
    id: 'strength-pushup-ladder',
    pillar: 'strength',
    difficulty: 'hard',
    domain: 'physical',
    format: 'checklist',
    title: 'Push-up ladder',
    instructions: 'A ladder of 2–4–6–4–2 push-ups with short rests.',
    steps: [
      'Start in a push-up position on the floor or knees.',
      'Do 2 reps, rest 20 seconds; 4 reps, rest 20 seconds.',
      'Continue with 6, then back down 4 and 2.',
      'Stop the ladder if your hips sag — form beats the count.',
    ],
    durationSec: 300,
    whyItWorks:
      'Ascending and descending volume adds quality repetitions without a long grind.',
    citation:
      'ACSM, 2009, Medicine & Science in Sports & Exercise — Progression models in resistance training for healthy adults',
    seatedVariant:
      'Seated press ladder: press against a sturdy table edge for 2, 4, 6, 4 and 2 repetitions, resting 20 seconds between steps.',
  },
  {
    id: 'strength-split-squat',
    pillar: 'strength',
    difficulty: 'hard',
    domain: 'physical',
    format: 'checklist',
    title: 'Split squats',
    instructions: 'Ten split squats per leg, holding a wall for balance.',
    steps: [
      'Step one foot forward into a split stance, fingertips on a wall.',
      'Lower straight down until the back knee is just above the floor.',
      'Push through the front foot to stand; keep the torso upright.',
      'Do ten per side, resting 30 seconds between sides.',
    ],
    durationSec: 300,
    whyItWorks:
      'Single-leg work exposes and closes left–right strength differences that affect walking and stairs.',
    citation:
      'Speirs et al., 2016, Journal of Strength and Conditioning Research — Unilateral vs bilateral squat training',
    seatedVariant:
      'Seated single-leg extensions: straighten one leg slowly to a comfortable lock, hold two seconds, lower over three seconds; ten per side.',
  },
  {
    id: 'strength-plank-hold',
    pillar: 'strength',
    difficulty: 'hard',
    domain: 'physical',
    format: 'timer',
    title: 'Plank and hollow hold',
    instructions: 'Two 45-second planks with a 30-second rest.',
    steps: [
      'Set up on forearms and toes, elbows under shoulders.',
      'Squeeze glutes and brace the belly as if bracing for a lift.',
      'Hold 45 seconds, breathing normally — drop to knees if the hips sag.',
      'Rest 30 seconds and repeat once.',
    ],
    durationSec: 180,
    whyItWorks:
      'Anti-extension holds train the trunk to resist movement, which is what it does all day.',
    citation:
      'McGill, 2010, Low Back Disorders — Evidence-based prevention and rehabilitation',
    seatedVariant:
      'Seated brace: sit tall with both feet flat, brace the trunk as if preparing to lift, and breathe normally for 45 seconds; repeat twice.',
  },
]
