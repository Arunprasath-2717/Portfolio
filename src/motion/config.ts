// Motion tokens. CSS reads the same values from design/tokens.css.

export const EASE = {
  /** a confident settle: fast out, long tail */
  cssSettle: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** for travel between two places (route flights) */
  cssCine: 'cubic-bezier(0.7, 0, 0.2, 1)',
  /** small UI state changes */
  cssUi: 'cubic-bezier(0.25, 0.6, 0.3, 1)',
} as const;

export const DURATION = {
  route: 0.85,
} as const;

/** Spring used by Motion for tactile feedback (presses, menu panel). */
export const SPRING = { type: 'spring', stiffness: 420, damping: 32, mass: 0.7 } as const;
