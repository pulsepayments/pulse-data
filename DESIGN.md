---
name: Pulse Data
description: Black page with violet light, or white, dusk photography, serif headlines and lit violet italics.
colors:
  black: "#0A0810"
  black-sheet: "#15101F"
  black-raised: "#231B37"
  black-deep: "#07050C"
  dark-ink: "#F5F2EC"
  dark-soft: "#B3ABC6"
  highlight: "#6D45FF"
  ultraviolet: "#2B1768"
  page: "#FFFFFF"
  mist: "#F5F3EE"
  ink: "#15111F"
  soft: "#5E586C"
  violet: "#6A35F2"
  violet-light: "#AB93FF"
  figure: "#1D1240"
  label-amber: "#FFB866"
  label-teal: "#5FD3C4"
  label-rose: "#FF8FA3"
typography:
  display:
    fontFamily: "Newsreader, Times New Roman, serif"
    fontSize: "clamp(42px, min(5.8vw, 9.4svh), 92px)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Newsreader, Times New Roman, serif"
    fontSize: "clamp(38px, 5vw, 76px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  statement:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(32px, 5vw, 74px)"
    fontWeight: 500
    lineHeight: 1.13
    letterSpacing: "-0.045em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "17px"
    lineHeight: 1.55
  label:
    fontFamily: "Geist Mono, monospace"
    fontSize: "14px"
rounded:
  input: "12px"
  pane: "20px"
  card: "28px"
  pill: "99px"
spacing:
  gutter: "clamp(18px, 4vw, 64px)"
  section: "clamp(88px, 10.5vw, 160px)"
---

# Design System: Pulse Data

Applies to `index.html` (`site.css`). `labs.html` and `sellers.html` still carry the previous dark look.

## Overview

The founder's brand banner sets the world: a worker at dusk, a serif headline, and violet light on the words that matter. The page is violet-tinted black lit by pools of violet light, or white for visitors whose device is in light mode. Depth comes from light and layers: glows behind the vision and the samples, a raised sheet for the labelling tool, one fully violet sheet for research, and objects with real shadows on top.

## Named rules

- **Two themes, one set of tokens.** Dark is the default in `:root`; light overrides the same tokens. Never hard-code a page or text colour. White surfaces that stay white in both themes use `#0E1526` text.
- **Key words are lit, never boxed.** `.lit` sets the key words of the hero and the vision in violet italics. The founder rejected solid violet boxes behind words.
- **Annotation shapes are for drawings and footage.** Outlines with square handles mark objects in photos and draw the field silhouettes; they never box copy.
- **The film stays dark in both themes**, like a product shot.
- **Depth is layers, not gradients.** `.sheet` lies over the page with rounded corners and a shadow. `.flip` is the research sheet: solid violet in dark, near-black in light. `.dusk` keeps the network section dark in both themes. `--glow` is the only light colour. `grain.png` keeps large flat areas from looking empty.
- **Label colours only label.** Amber, teal and rose appear in the film and the research figure, nowhere else.
- **Violet means "labelled" or "selected".** Highlights, annotations, the active region, the Pulse column, the main action on dark panels.
- **Two-voice headings.** Roman serif, then italic for the turn. The scroll statement is the one large sans line.
- **Mono is only for label names** such as `hard_hat`.
- **Photos are scene-setting.** Never caption brand images as partner-site footage.

## Motion

- Hero: two scenes crossfade every 10 seconds with a slow push in; labels draw themselves. The founder removed the pause button; devices set to reduce motion get still scenes.
- Lab names scroll on their own and stop on hover.
- Vision: pinned; scrolling moves through three beats while one set of points becomes lines of text, a hand, then a sunrise.
- Access: scrolling walks down a rock tunnel (WebGL, `tunnel.js`), past one ring of light per promise, and out into a real frame. Reduced motion jumps between stops; without WebGL the frame shows full size.
- The film: a five-chapter loop of about 14 seconds with a pause button and chapter buttons. Moving the pointer tilts the scene.
- Samples: a still grid. An opened tile grows in place and the others slide to make room. Nothing drifts.
- Fields: one big question at a time; points redraw the outline of its field. It moves on every 4 seconds until someone picks.
- Research figure: one set of points shows a gap, an experiment, a hand, then the gap filled.
- Field silhouettes draw once, then light up one at a time.
- Tool cards: below 1100px, scrolling down moves the pinned row sideways.
- Tool cards: one typed reply, one playhead, pulsing thin spots.
- The globe glides between regions with damping.
- The nav hides on scroll down and returns on scroll up.
- All of it is off or static under reduced motion.

## Do not

- Drop "researchers at" from the logo strip; the organisations themselves are not customers.
- Add customer logos, testimonials, prices or volumes until they are real.
- Use inline styles or scripts; the CSP forbids them.
