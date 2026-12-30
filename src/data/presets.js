export const MOODS = [
  { id: 'stressed', label: 'Stressed', emoji: '😮‍💨', recommendedPattern: 'box', recommendedMinutes: 5 },
  { id: 'anxious', label: 'Anxious', emoji: '🌀', recommendedPattern: '478', recommendedMinutes: 5 },
  { id: 'tired', label: 'Tired', emoji: '🌙', recommendedPattern: '478', recommendedMinutes: 10 },
  { id: 'restless', label: 'Restless', emoji: '⚡', recommendedPattern: 'coherent', recommendedMinutes: 10 },
  { id: 'neutral', label: 'Neutral', emoji: '🌿', recommendedPattern: 'coherent', recommendedMinutes: 10 },
  { id: 'calm', label: 'Calm', emoji: '✨', recommendedPattern: 'open', recommendedMinutes: 15 },
]

export const INTENTIONS = [
  'Peace',
  'Clarity',
  'Letting Go',
  'Focus',
  'Gratitude',
  'Self-Compassion',
]

export const ARRIVAL_CHECKLIST = [
  { id: 'posture', label: 'Lengthen your spine & soften your shoulders' },
  { id: 'jaw', label: 'Unclench your jaw and rest your hands softly' },
  { id: 'gaze', label: 'Gently lower your gaze or close your eyes' },
]

export const BREATH_PATTERNS = {
  box: {
    id: 'box',
    name: 'Box Breathing',
    subtitle: '4-4-4-4 · Focus & Calm',
    description: 'Steadies the nervous system and quiets racing thoughts.',
    openingLine: 'Settle in. Let your shoulders drop. We will breathe in a calm, steady box rhythm.',
    closingLine: 'Slowly return to your natural breath. Notice the quiet you created.',
    phases: [
      { key: 'inhale', label: 'Inhale', seconds: 4, cue: 'Breathe in slowly through your nose', voice: 'Breathe in' },
      { key: 'hold1', label: 'Hold', seconds: 4, cue: 'Rest gently at the top of the breath', voice: 'Hold' },
      { key: 'exhale', label: 'Exhale', seconds: 4, cue: 'Release softly and drop your shoulders', voice: 'Exhale slowly' },
      { key: 'hold2', label: 'Hold', seconds: 4, cue: 'Pause in stillness before the next breath', voice: 'Rest' },
    ],
  },
  478: {
    id: '478',
    name: '4-7-8 Breathing',
    subtitle: '4-7-8 · Deep Unwind',
    description: 'Signals safety to your body — ideal for anxiety or sleep.',
    openingLine: 'Allow your body to grow heavy and supported. Follow the slow rhythm of your breath.',
    closingLine: 'Take one gentle sigh out. Let this calm carry into the rest of your day.',
    phases: [
      { key: 'inhale', label: 'Inhale', seconds: 4, cue: 'Draw a quiet, easy breath in', voice: 'Inhale' },
      { key: 'hold1', label: 'Hold', seconds: 7, cue: 'Let the calm settle through your chest', voice: 'Hold gently' },
      { key: 'exhale', label: 'Exhale', seconds: 8, cue: 'Exhale slowly like a soft sigh', voice: 'Release out' },
    ],
  },
  coherent: {
    id: 'coherent',
    name: 'Coherent Breath',
    subtitle: '5-5 · Balance & Flow',
    description: 'Creates a smooth, restorative rhythm for heart and mind.',
    openingLine: 'Let your breath move like slow waves on a quiet shore.',
    closingLine: 'Open your awareness gently to the room around you.',
    phases: [
      { key: 'inhale', label: 'Inhale', seconds: 5, cue: 'Expand your belly smoothly', voice: 'Breathe in' },
      { key: 'exhale', label: 'Exhale', seconds: 5, cue: 'Let go with an even, effortless exhale', voice: 'Breathe out' },
    ],
  },
  open: {
    id: 'open',
    name: 'Open Awareness',
    subtitle: 'Unpaced · Master Guide',
    description: 'Natural breathing with serene, unhurried coaching cues.',
    openingLine: 'Take a deep breath in, and let everything else wait outside this moment.',
    closingLine: 'Bring a gentle smile to your mind. Thank yourself for showing up.',
    phases: [],
    cues: [
      'Notice the natural rise and fall of your breath without forcing it.',
      'Soften your forehead, your eyes, and the space between your brows.',
      'When a thought arrives, quietly label it "thinking" and return to the breath.',
      'Listen to the sounds around you as simple waves passing through silence.',
      'Feel the steady weight of your body supported beneath you.',
      'Rest in the quiet gap right after each exhale.',
    ],
  },
}

export const MASTER_PROGRAMS = [
  {
    id: 'morning-clarity',
    title: 'Morning Clarity',
    duration: 5,
    patternId: 'coherent',
    tag: 'Focus',
    description: 'Clear morning fog and set a calm, deliberate tone for your day.',
  },
  {
    id: 'somatic-unwind',
    title: 'Somatic Unwind',
    duration: 10,
    patternId: '478',
    tag: 'Stress Relief',
    description: 'Release jaw, neck, and chest tension with guided exhale lengthening.',
  },
  {
    id: 'deep-work',
    title: 'Pre-Work Anchor',
    duration: 5,
    patternId: 'box',
    tag: 'Productivity',
    description: 'Sharpens attention and clears open mental tabs before deep focus.',
  },
  {
    id: 'metta',
    title: 'Loving-Kindness',
    duration: 15,
    patternId: 'open',
    tag: 'Compassion',
    description: 'Cultivate warmth and steadiness toward yourself and others.',
  },
]

export const QUICK_RESETS = [
  {
    id: 'sigh',
    title: 'Physiological Sigh',
    subtitle: '60 sec · Instant Calm',
    cue: 'Two quick inhales through the nose, one long slow exhale through the mouth.',
    patternId: '478',
    duration: 1,
  },
  {
    id: 'grounding',
    title: '5-4-3-2-1 Grounding',
    subtitle: '2 min · Anxiety Reset',
    cue: 'Notice 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.',
    patternId: 'open',
    duration: 2,
  },
]

export const AMBIENT_TRACKS = [
  { id: 'none', label: 'Silence' },
  { id: 'rain', label: 'Soft Rain' },
  { id: 'jungle', label: 'Jungle Birds' },
  { id: 'brown', label: 'Brown Noise' },
  { id: 'ocean', label: 'Ocean Waves' },
  { id: 'drone', label: 'Bowl Drone' },
]

export const BELL_STYLES = [
  { id: 'bowl', label: 'Tibetan Bowl' },
  { id: 'crystal', label: 'Crystal Bowl' },
  { id: 'gong', label: 'Zen Gong' },
  { id: 'chime', label: 'Soft Chime' },
  { id: 'raindrop', label: 'Raindrop' },
  { id: 'wood', label: 'Woodblock' },
]

export const FOUNDATIONS_PROGRAM = [
  { day: 1, title: 'Arrive in Stillness', duration: 3, patternId: 'coherent', focus: 'Posture & gentle breath awareness' },
  { day: 2, title: 'Steady the Mind', duration: 5, patternId: 'box', focus: 'Box rhythm to quiet mental noise' },
  { day: 3, title: 'Soften Tension', duration: 5, patternId: '478', focus: 'Release jaw, neck, and shoulder stress' },
  { day: 4, title: 'Notice & Return', duration: 7, patternId: 'open', focus: 'Label thoughts lightly without judging' },
  { day: 5, title: 'Deepen the Exhale', duration: 10, patternId: '478', focus: 'Lengthen exhales for nervous-system calm' },
  { day: 6, title: 'Open Presence', duration: 10, patternId: 'open', focus: 'Expand awareness to sound and breath' },
  { day: 7, title: 'Carry It Forward', duration: 12, patternId: 'coherent', focus: 'Integrate calm into everyday moments' },
]

export const DURATION_PRESETS = [2, 5, 10, 15, 20, 30]
