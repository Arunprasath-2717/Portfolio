// Brand configuration: one source for colour and identity values used outside CSS
// (meta theme-color, favicon and OG generation, case-study accents).
// design/tokens.css mirrors PALETTE; change both together.

export const PALETTE = {
  ground: '#08090a',
  ground2: '#141517',
  ground3: '#222427',
  fg: '#eef3f7',
  fgDim: '#9ea7ae',
  acc: '#ccff00',
  onAcc: '#08090a',
} as const;

export const BRAND = {
  /** the mark: a citation bracket around the initials */
  initials: 'AP',
  themeColor: PALETTE.ground,
  nameLines: ['Arun', 'Prasath P'],
} as const;

/** Case-study accents stay inside the one-accent system: the mark, at different strengths. */
export const PROJECT_ACCENT: Record<string, { accent: string }> = {
  verifai: { accent: PALETTE.acc },
  'atlox-ai': { accent: PALETTE.acc },
  cadastravision: { accent: PALETTE.acc },
};
