// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import type { Action } from '../schema'

/** Health pillar — 9 tasks, three per difficulty. */
export const HEALTH_ACTIONS: readonly Action[] = [
  {
    id: 'health-box-breathing',
    pillar: 'health',
    difficulty: 'easy',
    domain: 'mindfulness',
    format: 'timer',
    title: 'Box breathing',
    instructions: 'Two minutes of 4–4–4–4 breathing: in, hold, out, hold.',
    steps: [
      'Sit with both feet on the floor and the spine upright.',
      'Breathe in for four counts.',
      'Hold for four counts, then breathe out for four.',
      'Hold empty for four, then repeat for two minutes.',
    ],
    durationSec: 120,
    whyItWorks:
      'Slow paced breathing raises vagal tone and lowers perceived stress within minutes.',
    citation:
      'Zaccaro et al., 2018, Frontiers in Human Neuroscience — How breath-control can change your life',
    seatedVariant: 'Written for seated practice.',
  },
  {
    id: 'health-body-scan',
    pillar: 'health',
    difficulty: 'easy',
    domain: 'mindfulness',
    format: 'timer',
    title: 'Five-minute body scan',
    instructions: 'Move attention slowly from feet to head, noticing without changing.',
    steps: [
      'Sit or lie somewhere you will not be interrupted.',
      'Bring attention to the soles of the feet — temperature, pressure, contact.',
      'Move slowly up: calves, hips, belly, chest, hands, shoulders, jaw, forehead.',
      'When the mind wanders, return to the last place you noticed.',
    ],
    durationSec: 300,
    whyItWorks:
      'Body-scan practice reduces rumination and improves interoceptive awareness.',
    citation:
      'Goyal et al., 2014, JAMA Internal Medicine — Meditation programs for psychological stress and well-being',
  },
  {
    id: 'health-wind-down',
    pillar: 'health',
    difficulty: 'easy',
    domain: 'mindfulness',
    format: 'checklist',
    title: 'Wind-down check',
    instructions: 'Four small things that make tonight’s sleep easier.',
    steps: [
      'Drink a glass of water.',
      'Dim the lights in the room you are in.',
      'Write down the one thing you need to remember tomorrow.',
      'Put your phone out of arm’s reach before you finish.',
    ],
    durationSec: 180,
    whyItWorks:
      'A short, repeated pre-sleep routine shortens sleep-onset time.',
    citation:
      'Haghayegh et al., 2019, Sleep Medicine Reviews — Before-bedtime passive body heating and sleep',
  },
  {
    id: 'health-478-breathing',
    pillar: 'health',
    difficulty: 'medium',
    domain: 'mindfulness',
    format: 'timer',
    title: '4-7-8 breathing',
    instructions: 'Three minutes of in-4, hold-7, out-8 breathing.',
    steps: [
      'Sit upright, tongue resting behind the top teeth.',
      'Breathe in through the nose for four counts.',
      'Hold for seven counts.',
      'Breathe out through the mouth for eight counts, and repeat for three minutes.',
    ],
    durationSec: 180,
    whyItWorks:
      'A long exhale relative to the inhale slows heart rate and supports relaxation.',
    citation:
      'Zaccaro et al., 2018, Frontiers in Human Neuroscience — How breath-control can change your life',
  },
  {
    id: 'health-quiet-sitting',
    pillar: 'health',
    difficulty: 'medium',
    domain: 'mindfulness',
    format: 'timer',
    title: 'Five minutes of quiet',
    instructions: 'Sit still with open attention and no input for five minutes.',
    steps: [
      'Sit somewhere comfortable and set the phone aside, face down.',
      'Choose one anchor: the breath, or the sounds around you.',
      'Keep attention there; when it drifts, note it and come back.',
      'Stay for the full five minutes, even if it feels dull.',
    ],
    durationSec: 300,
    whyItWorks:
      'Brief open-monitoring practice improves sustained attention and reduces reactivity.',
    citation:
      'Goyal et al., 2014, JAMA Internal Medicine — Meditation programs for psychological stress and well-being',
  },
  {
    id: 'health-gratitude',
    pillar: 'health',
    difficulty: 'medium',
    domain: 'mental',
    format: 'checklist',
    title: 'Three good things',
    instructions: 'Write three specific good things from the last 24 hours.',
    steps: [
      'Take a pen and paper — writing beats thinking here.',
      'Write three things that went well in the last day.',
      'Add one sentence per item on why it happened.',
      'Read them back before you close the notebook.',
    ],
    durationSec: 240,
    whyItWorks:
      'The three-good-things exercise reliably raises mood and sleep quality over weeks.',
    citation:
      'Seligman et al., 2005, American Psychologist — Positive psychology progress',
  },
  {
    id: 'health-ten-minute-meditation',
    pillar: 'health',
    difficulty: 'hard',
    domain: 'mindfulness',
    format: 'timer',
    title: 'Ten-minute sitting',
    instructions: 'A ten-minute unguided sitting practice.',
    steps: [
      'Sit cross-legged, on a chair, or kneeling — whichever lets you stay still.',
      'Close the eyes or lower the gaze and take three slow breaths.',
      'Rest attention on the breath at the nostrils; count breaths to ten, then restart.',
      'When you notice you have drifted, that noticing is the practice — return and continue.',
    ],
    durationSec: 600,
    whyItWorks:
      'Longer sustained practice produces larger effects on attention and stress than brief drop-ins.',
    citation:
      'Goyal et al., 2014, JAMA Internal Medicine — Meditation programs for psychological stress and well-being',
  },
  {
    id: 'health-cold-finish',
    pillar: 'health',
    difficulty: 'hard',
    domain: 'mindfulness',
    format: 'checklist',
    title: 'Cool finish and breathe',
    instructions: 'Thirty seconds of cool water at the end of a shower, breathing slowly.',
    steps: [
      'Finish your usual shower as normal.',
      'Turn the water cool — not icy — for 30 seconds.',
      'Breathe slowly and long, keeping the shoulders down.',
      'Step out and dry off briskly; skip this if you have a heart condition.',
    ],
    durationSec: 120,
    whyItWorks:
      'Brief cool exposure plus slow breathing trains tolerance for discomfort without prolonged stress.',
    citation:
      'Šrámek et al., 2000, European Journal of Applied Physiology — Cold water immersion and the stress response',
    seatedVariant: 'Seated alternative: cool cloth on the face and 30 seconds of slow breathing.',
  },
  {
    id: 'health-screen-free',
    pillar: 'health',
    difficulty: 'hard',
    domain: 'mindfulness',
    format: 'checklist',
    title: 'Screen-free stretch',
    instructions: 'Ten minutes without a screen, ending with a gentle stretch.',
    steps: [
      'Put every screen in another room or face down and out of reach.',
      'Spend the first five minutes on something physical: tidying, stretching, tea.',
      'Stretch the neck, shoulders and hips slowly for the last five.',
      'Notice how the room feels without input before you pick anything up again.',
    ],
    durationSec: 600,
    whyItWorks:
      'A protected screen-free window lowers arousal before sleep and breaks the checking loop.',
    citation:
      'Hale & Guan, 2015, Sleep Medicine Reviews — Screen time and sleep among school-aged children and adolescents',
  },
]
