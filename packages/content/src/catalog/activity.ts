// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
import type { Action } from '../schema'

/** Activity pillar — 9 tasks, three per difficulty. */
export const ACTIVITY_ACTIONS: readonly Action[] = [
  {
    id: 'activity-march',
    pillar: 'activity',
    difficulty: 'easy',
    domain: 'physical',
    format: 'timer',
    title: 'March in place',
    instructions: 'Three minutes of steady marching, indoors.',
    steps: [
      'Stand tall and start marching on the spot.',
      'Lift the knees to hip height, swinging the arms naturally.',
      'Keep a pace you could talk through for three minutes.',
      'Slow down for the last 30 seconds before you stop.',
    ],
    durationSec: 180,
    whyItWorks:
      'Light continuous movement raises blood flow and breaks up long sitting without needing space or weather.',
    citation:
      'Piercy et al., 2018, JAMA — Physical activity guidelines for Americans, 2nd edition',
    seatedVariant:
      'Seated march: sit tall and lift alternate knees as high as comfortable for the same three minutes, swinging the arms gently.',
  },
  {
    id: 'activity-walk-five',
    pillar: 'activity',
    difficulty: 'easy',
    domain: 'physical',
    format: 'timer',
    title: 'Five-minute walk',
    instructions: 'A five-minute walk at a comfortable pace, indoors or out.',
    steps: [
      'Put on shoes you can walk in and step outside or into a corridor.',
      'Walk at a pace where you can still hold a conversation.',
      'Keep the shoulders relaxed and the stride natural.',
      'Come back at five minutes — the app keeps the time for you.',
    ],
    durationSec: 300,
    whyItWorks:
      'Even five minutes of walking lowers resting blood pressure and improves mood.',
    citation:
      'Lee et al., 2012, The Lancet — Effect of physical inactivity on major non-communicable diseases',
    seatedVariant: 'Seated option: arm circles and ankle pumps for five minutes.',
  },
  {
    id: 'activity-desk-mobility',
    pillar: 'activity',
    difficulty: 'easy',
    domain: 'physical',
    format: 'checklist',
    title: 'Desk mobility flow',
    instructions: 'Six gentle movements, ten slow repetitions each.',
    steps: [
      'Neck: slow half-circles, five each way.',
      'Shoulders: roll back ten times, then forward ten.',
      'Spine: seated twists, five per side.',
      'Hips and ankles: seated knee lifts and ankle circles, ten each.',
    ],
    durationSec: 180,
    whyItWorks:
      'Short mobility breaks reduce stiffness and restore range after long static sitting.',
    citation:
      'Waongenngarm et al., 2018, Journal of Occupational Health — Active breaks and musculoskeletal discomfort',
    seatedVariant:
      'The whole flow is done seated at a desk — keep both feet flat and move only within a comfortable range.',
  },
  {
    id: 'activity-brisk-walk',
    pillar: 'activity',
    difficulty: 'medium',
    domain: 'physical',
    format: 'timer',
    title: 'Brisk ten-minute walk',
    instructions: 'Ten minutes at a pace that makes talking slightly harder.',
    steps: [
      'Start at an easy pace for the first minute.',
      'Lift the pace until breathing is deeper but you can still speak in sentences.',
      'Swing the arms and keep the shoulders down.',
      'Ease off for the final minute so you finish calm.',
    ],
    durationSec: 600,
    whyItWorks:
      'Brisk walking is the most accessible moderate-intensity activity and carries the clearest evidence base.',
    citation:
      'Murtagh et al., 2015, British Journal of Sports Medicine — Walking: the first steps in cardiovascular disease prevention',
    seatedVariant:
      'Seated brisk option: march the arms briskly and pump the feet for ten minutes from a stable chair, easing off for the final minute.',
  },
  {
    id: 'activity-stairs',
    pillar: 'activity',
    difficulty: 'medium',
    domain: 'physical',
    format: 'checklist',
    title: 'Stair intervals',
    instructions: 'Six one-floor climbs at a steady pace, walking down between.',
    steps: [
      'Find a flight of stairs you can climb safely, holding the rail.',
      'Climb one floor at a steady pace — no rushing.',
      'Walk back down slowly, using the rail.',
      'Repeat six times, resting at the bottom if breathing gets hard.',
    ],
    durationSec: 360,
    whyItWorks:
      'Stair climbing is a compact way to reach moderate-to-vigorous intensity.',
    citation:
      'Boreham et al., 2005, Preventive Medicine — Training effects of short bouts of stair climbing',
    seatedVariant:
      'Seated intervals: alternate 30 seconds of fast seated knee lifts with 30 seconds of rest, six times.',
  },
  {
    id: 'activity-mobility-flow',
    pillar: 'activity',
    difficulty: 'medium',
    domain: 'physical',
    format: 'checklist',
    title: 'Hip and spine flow',
    instructions: 'A five-minute sequence of hip openers and spinal rotations.',
    steps: [
      'Cat–cow: ten slow rounds on hands and knees.',
      'World’s greatest stretch: five per side, holding three breaths.',
      'Standing hip circles: ten each direction.',
      'Finish with a 30-second forward fold and 30 seconds of slow breathing.',
    ],
    durationSec: 300,
    whyItWorks:
      'Multi-planar movement restores the hip and thoracic motion that sitting compresses.',
    citation:
      'Behm & Chaouachi, 2011, European Journal of Applied Physiology — A review of the acute effects of static and dynamic stretching',
    seatedVariant:
      'Seated flow: neck half-circles, seated spinal twists, ankle circles and slow shoulder rolls — five to ten repetitions each, no kneeling or floor work.',
  },
  {
    id: 'activity-fast-walk',
    pillar: 'activity',
    difficulty: 'hard',
    domain: 'physical',
    format: 'timer',
    title: 'Fast ten-minute walk',
    instructions: 'Ten minutes at the fastest pace you can hold while still walking.',
    steps: [
      'Warm up for one minute at an easy pace.',
      'Lift to a fast walk — arms driving, strides long.',
      'Hold the pace for eight minutes; a slight hill makes it harder.',
      'Cool down for the final minute.',
    ],
    durationSec: 600,
    whyItWorks:
      'Sustained fast walking reaches vigorous intensity with far less impact than running.',
    citation:
      'Piercy et al., 2018, JAMA — Physical activity guidelines for Americans, 2nd edition',
    seatedVariant:
      'Seated fast option: drive the arms and pump the feet at a quick, sustainable rhythm for ten minutes; wheelchair users can push at a fast but controlled pace.',
  },
  {
    id: 'activity-step-ups',
    pillar: 'activity',
    difficulty: 'hard',
    domain: 'physical',
    format: 'checklist',
    title: 'Step-up intervals',
    instructions: 'Four 45-second blocks of step-ups on a low, stable step.',
    steps: [
      'Choose a step no higher than your knee, and hold a rail.',
      'Step up with the right leg, down, then left — steady rhythm for 45 seconds.',
      'Rest 30 seconds, breathing through the nose.',
      'Repeat for four blocks.',
    ],
    durationSec: 300,
    whyItWorks:
      'Step-ups combine leg strength and cardiorespiratory work in one small space.',
    citation:
      'Olson et al., 2018, Journal of Sports Science & Medicine — Step-up exercise and cardiovascular fitness',
    seatedVariant:
      'Seated blocks: press the feet down and lift alternate knees for 45 seconds, rest 30 seconds, and repeat four times.',
  },
  {
    id: 'activity-stair-climb',
    pillar: 'activity',
    difficulty: 'hard',
    domain: 'physical',
    format: 'timer',
    title: 'Eight-minute stair climb',
    instructions: 'Climb stairs continuously for eight minutes, resting on the landings.',
    steps: [
      'Hold the rail and climb at a pace you can sustain.',
      'Rest on a landing for 20 seconds whenever breathing gets ragged.',
      'Keep the effort continuous — the eight minutes includes rests.',
      'Walk slowly for the final minute to cool down.',
    ],
    durationSec: 480,
    whyItWorks:
      'Continuous stair climbing is vigorous activity that builds leg endurance quickly.',
    citation:
      'Boreham et al., 2005, Preventive Medicine — Training effects of short bouts of stair climbing',
    seatedVariant:
      'Seated climb: continuous seated marching with arm drives for eight minutes, resting on the spot whenever breathing gets ragged.',
  },
]
