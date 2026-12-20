---
name: Evidence
description: An engineer's reviewed manuscript. A static ink ground, ivory type and one stone-coloured pen that marks what matters; all motion lives in content and controls.
colors:
  ink: "#111213"
  ink-2: "#1f2123"
  ink-3: "#1f2123"
  paper: "#ffffff"
  paper-dim: "#a3a7ab"
  mark: "#c8ff2e"
  mark-text: "#c8ff2e"
typography:
  name:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Arial Narrow, sans-serif"
    fontSize: "clamp(4.2rem, 19.5vw, 22rem)"
    fontWeight: 800
    lineHeight: 0.8
  project:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Arial Narrow, sans-serif"
    fontSize: "clamp(3.6rem, 12.5vw, 13rem)"
    fontWeight: 800
    lineHeight: 0.82
  chapter:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Arial Narrow, sans-serif"
    fontSize: "clamp(2.4rem, 6vw, 6.4rem)"
    fontWeight: 250
    lineHeight: 0.95
  h3:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, Arial Narrow, sans-serif"
    fontSize: "clamp(1.3rem, 1.9vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.2
  lede:
    fontFamily: "Geist Variable, Geist, Segoe UI, sans-serif"
    fontSize: "clamp(1.1rem, 1.45vw, 1.4rem)"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Geist Variable, Geist, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  note:
    fontFamily: "Newsreader, Georgia, serif"
    fontStyle: italic
  micro:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "0.76rem"
    fontWeight: 400
rounded:
  none: "0px"
spacing:
  gutter: "clamp(1.25rem, 3.2vw, 3rem)"
  section: "clamp(6.5rem, 13vw, 12rem)"
  nav: "4.25rem"
  max: "1640px"
components:
  button-solid:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.85rem 1.35rem 0.85rem 1.5rem"
    height: "3.25rem"
  button-solid-hover:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.ink}"
  button-line:
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
  link-underline:
    textColor: "{colors.paper}"
---

# Evidence

## Overview

The site reads like a reviewed engineering manuscript. Claims are set in large condensed type, and the vermilion pen marks the evidence behind them. The ground never moves. Every animation belongs to a piece of content or a control and settles quickly.

## Colors

The palette is deep graphite black #08090A (`ground`, every background), graphite #141517 (`ground-2`, panels), lighter graphite #222427 (`ground-3`, hover fills), Electric Lime #CCFF00 (`acc`: buttons, the Résumé pill, marks and underlines, with graphite text on top) and frost white #EEF3F7 text. Secondary text is #9EA7AE; hairlines are frost white at 14% and 32%. The hero is the liquid-metal shader from the earlier site (src/cinema/LiquidMetal.tsx): liquid metal behind diagonal bevelled glass fins, recoloured from crimson to Electric Lime on graphite, with a veil that keeps the centre dark.

## Typography

- **Bricolage Grotesque:** display type. Its width axis (75–100) is the motion. Names set narrow and heavy.
- **Geist:** body text.
- **Newsreader italic:** annotations only, such as "Problem", "Built" and the hero's focus line.
- **Geist Mono:** labels, dates and numbers.

## Layout

A 12-column grid with a generous gutter. The hero fills the first viewport with a centred stack: the name in brushed steel, the focus line, one sentence, two actions, and a footer row with location, a scroll button and availability. Projects alternate media left and right, then stack below 1100 px.

## Elevation & Depth

Flat. The one depth cue is the ink-offset shadow on solid buttons and the pointer preview, which collapses on press.

## Shapes

Square corners throughout. The recurring shape is the citation bracket ⌜ ⌟. It appears in the mark, the favicon, focus rings, heading reveals and image frames.

## Components

- **Buttons:** directional fill, label roll, arrow travel, press collapse, bracket focus ring, busy and done states.
- **Links:** a pen underline that enters from the pointer's side.
- **Kinetic text:** four variants: `set`, `mark`, `chars`, `words`.
- **Reveals:** four kinds: `rise`, `fade`, `clip`, `draw`.
- **Cinema layer:** opening slate, chapter rail, decoding labels, pointer preview, progress line.

## Do's and Don'ts

- Do keep every animation optional: content is visible without JS, and reduced motion removes staggers and the slate.
- Do use real screenshots and sourced numbers only.
- Don't add animated, WebGL or parallax backgrounds, particles, marquees, pills, skill bars or badges.
- Don't use a second accent colour.
