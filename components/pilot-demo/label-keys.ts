// Message keys (namespace `pilot404`) the demo scoreboard needs; shared by the pages that render it.
export const PILOT_LABEL_KEYS = [
  'scan', 'new_match', 'race_to', 'start', 'back', 'player_a', 'player_b', 'win', 'racks', 'game',
  'undo', 'end', 'match_log', 'won_rack', 'winner', 'beat', 'next_match', 'done', 'rename', 'lang', 'room_only',
] as const

export type PilotDemoLabels = Record<(typeof PILOT_LABEL_KEYS)[number], string>

export const PILOT_PLAYER_KEYS = ['badge', 'full', 'exit', 'rotate', 'tap'] as const

export type PilotPlayerText = Record<(typeof PILOT_PLAYER_KEYS)[number], string>
