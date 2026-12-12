// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import type { Action } from '../schema'

/** Speed pillar — 9 tasks, three per difficulty. */
export const SPEED_ACTIONS: readonly Action[] = [
  {
    id: 'speed-reaction-tap',
    pillar: 'speed',
    difficulty: 'easy',
    domain: 'physical',
    format: 'puzzle',
    puzzle: 'reaction',
    title: 'Reaction tap',
    instructions: 'Tap the pad the instant it lights up. The app times five trials.',
    steps: [
      'Sit or stand with your tapping hand free.',
      'Press start and watch the pad.',
      'Tap the moment it turns orange — do not guess early.',
      'Repeat for all five trials; the app shows your median.',
    ],
    durationSec: 120,
    whyItWorks:
      'Simple reaction time is a marker of central processing speed and improves with repeated short drills.',
    citation:
      'Woods et al., 2015, Frontiers in Human Neuroscience — Factors influencing the latency of simple reaction time',
    seatedVariant: 'The drill is already seated.',
  },
  {
    id: 'speed-finger-taps',
    pillar: 'speed',
    difficulty: 'easy',
    domain: 'physical',
    format: 'checklist',
    title: 'Finger tap bursts',
    instructions: 'Three 10-second bursts of maximum-rate finger tapping, 20 seconds apart.',
    steps: [
      'Rest your index finger on the desk edge.',
      'Tap as fast as you can for 10 seconds — quality over arm movement.',
      'Rest 20 seconds, shaking the hand loose.',
      'Repeat for three bursts total.',
    ],
    durationSec: 120,
    whyItWorks:
      'Short maximal-rate tapping bouts recruit motor units without producing fatigue.',
    citation:
      'Aoki et al., 2002, Journal of Clinical Neurophysiology — Finger tapping and motor cortex excitability',
    seatedVariant: 'Desk-tapping is naturally seated.',
  },
  {
    id: 'speed-quick-feet',
    pillar: 'speed',
    difficulty: 'easy',
    domain: 'physical',
    format: 'timer',
    title: 'Quick feet',
    instructions: 'Run on the spot at a fast cadence for three 20-second efforts.',
    steps: [
      'Stand with feet hip-width apart and arms bent.',
      'Run on the spot quickly for 20 seconds, staying light on the toes.',
      'Walk in place for 30 seconds.',
      'Repeat three rounds — about two minutes in total.',
    ],
    durationSec: 150,
    whyItWorks:
      'Fast, low-load stepping trains turnover and coordination with minimal joint stress.',
    citation:
      'Buchheit & Laursen, 2013, Sports Medicine — High-intensity interval training, solutions to the programming puzzle',
    seatedVariant:
      'Seated fast marching from a sturdy chair: lift alternate knees at a quick but controlled pace for 20 seconds, then rest 30 seconds; repeat three times.',
  },
  {
    id: 'speed-shuttle-jog',
    pillar: 'speed',
    difficulty: 'medium',
    domain: 'physical',
    format: 'checklist',
    title: '10-metre shuttles',
    instructions: 'Six 10-metre efforts at a fast jog, walking back each time.',
    steps: [
      'Mark two points 10 metres apart (a room can work).',
      'Jog fast to the far mark and touch it.',
      'Walk back to the start, breathing through the nose.',
      'Repeat six times — stop early if you feel unsteady.',
    ],
    durationSec: 240,
    whyItWorks:
      'Short repeat-efforts improve acceleration mechanics and turn over without sustained running load.',
    citation:
      'Dellal et al., 2010, Journal of Strength and Conditioning Research — Repeated sprint ability in soccer players',
    seatedVariant:
      'Seated fast heel taps: alternate tapping the feet forward and back at a quick pace for the same work intervals, resting between each; no floor space needed.',
  },
  {
    id: 'speed-choice-reaction',
    pillar: 'speed',
    difficulty: 'medium',
    domain: 'mental',
    format: 'puzzle',
    puzzle: 'reaction',
    title: 'Choice reaction',
    instructions: 'Five timed reactions where you must wait, then respond correctly.',
    steps: [
      'Press start and keep your eyes on the pad.',
      'Wait for the flash — early taps are discarded.',
      'Tap as soon as it colours; accuracy first, speed follows.',
      'Note your median and try to beat it next week, not today.',
    ],
    durationSec: 150,
    whyItWorks:
      'Choosing when to respond trains stimulus–response mapping, not just raw movement speed.',
    citation:
      'Donders, 1969 (reprint), Acta Psychologica — On the speed of mental processes',
  },
  {
    id: 'speed-tap-alternating',
    pillar: 'speed',
    difficulty: 'medium',
    domain: 'physical',
    format: 'checklist',
    title: 'Alternating hand taps',
    instructions: 'Tap the desk with alternating hands for three 15-second rounds.',
    steps: [
      'Place both hands flat on the desk.',
      'Tap left, right, left, right as evenly and quickly as you can for 15 seconds.',
      'Rest 15 seconds with slow breathing.',
      'Repeat three rounds, keeping the rhythm steady rather than frantic.',
    ],
    durationSec: 150,
    whyItWorks:
      'Alternating hand rhythm trains interhemispheric coordination and steady pacing.',
    citation:
      'Swinnen, 2002, Journal of Motor Behavior — Intermanual coordination: from behavioural principles to neural-network interactions',
    seatedVariant: 'Fully seated — keep the back supported.',
  },
  {
    id: 'speed-sprint-10m',
    pillar: 'speed',
    difficulty: 'hard',
    domain: 'physical',
    format: 'checklist',
    title: '10-metre sprints',
    instructions: 'Five short sprints over 10 metres, walking back to recover.',
    steps: [
      'Warm up with 30 seconds of marching and ankle circles.',
      'Sprint 10 metres at near-maximum effort.',
      'Walk back slowly and breathe through the nose before the next one.',
      'Repeat five times; stop if a muscle tightens or the surface is slick.',
    ],
    durationSec: 300,
    whyItWorks:
      'Very short maximal efforts raise power output with far less joint load than sustained running.',
    citation:
      'Gibala et al., 2012, Journal of Physiology — Physiological adaptations to low-volume interval training',
    seatedVariant:
      'Seated arm sprints: drive bent arms back and forth as fast as comfortable for 10 seconds, rest fully, and repeat five times. Wheelchair users can push at a controlled sprint pace on a clear surface.',
  },
  {
    id: 'speed-sprint-in-place',
    pillar: 'speed',
    difficulty: 'hard',
    domain: 'physical',
    format: 'timer',
    title: 'Sprint in place',
    instructions: 'Three 10-second all-out bursts on the spot, 30 seconds of walking between.',
    steps: [
      'Stand tall with arms bent at 90 degrees.',
      'Run on the spot as fast as you can for 10 seconds.',
      'Walk for 30 seconds, breathing in through the nose.',
      'Repeat three rounds, then stand still for 30 seconds.',
    ],
    durationSec: 180,
    whyItWorks:
      'Maximal short bursts drive cardiovascular and neuromuscular adaptation quickly.',
    citation:
      'Gibala et al., 2012, Journal of Physiology — Physiological adaptations to low-volume interval training',
    seatedVariant:
      'Seated sprint: brace against a wall in a stable chair and pump the arms hard for 10 seconds, then sit tall and breathe for 30 seconds; repeat three times.',
  },
  {
    id: 'speed-dual-task',
    pillar: 'speed',
    difficulty: 'hard',
    domain: 'mental',
    format: 'checklist',
    title: 'Dual-task tapping',
    instructions: 'Tap a rhythm while counting down from 100 by threes.',
    steps: [
      'Start tapping a steady beat with your dominant hand.',
      'Silently count down from 100 in steps of three (100, 97, 94…).',
      'Keep both going for 60 seconds without stopping the tapping.',
      'Rest 30 seconds, then repeat once more.',
    ],
    durationSec: 180,
    whyItWorks:
      'Dividing attention between a motor rhythm and mental arithmetic exposes and trains attentional switching.',
    citation:
      'Diamond, 2013, Annual Review of Psychology — Executive functions',
  },
]
