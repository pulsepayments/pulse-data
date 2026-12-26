---
name: Pulse Data
description: Layered deep petrol or white page, dusk photography, serif headlines and solid violet highlights.
colors:
  petrol: "#0F292D"
  petrol-sheet: "#173A3E"
  petrol-raised: "#1F474B"
  petrol-deep: "#07181B"
  dark-ink: "#F5F2EC"
  dark-soft: "#ABC2C1"
  highlight: "#6D45FF"
  paper: "#EFEBE2"
  page: "#FFFFFF"
  mist: "#F5F3EE"
  ink: "#10292C"
  soft: "#546669"
  violet: "#6A35F2"
  violet-light: "#AB93FF"
  figure: "#241D3D"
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

The founder's brand banner sets the world: a worker at dusk, a serif headline, and solid violet behind the words that matter. The page is a deep petrol that violet and warm white both stand out on, or white for visitors whose device is in light mode. Depth comes from layers: the page, a lighter sheet over it, one paper-coloured sheet over that, and objects with real shadows on top.

## Named rules

- **Two themes, one set of tokens.** Dark is the default in `:root`; light overrides the same tokens. Never hard-code a page or text colour. White surfaces that stay white in both themes use `#0E1526` text.
- **The highlight is the signature.** `.hl` is a solid violet block with a soft glow and white text, on the key words of the hero and the statement only.
- **Annotation shapes are for drawings and footage.** Outlines with square handles mark objects in photos and draw the field silhouettes; they never box copy.
- **The labelling tool stays dark in both themes**, like a product shot.
- **Depth is layers, not gradients.** `.sheet` lies over the page with rounded corners and a shadow. `.flip` uses the opposite theme's tokens, once per page (research). `grain.png` keeps large flat areas from looking empty.
- **Label colours only label.** Amber, teal and rose appear in the labelling tool, its key and the research figure, nowhere else.
- **Violet means "labelled" or "selected".** Highlights, annotations, the active region, the Pulse column, the main action on dark panels.
- **Two-voice headings.** Roman serif, then italic for the turn. The scroll statement is the one large sans line.
- **Mono is only for label names** such as `hard_hat`.
- **Photos are scene-setting.** Never caption brand images as partner-site footage.

## Motion

- Hero: two scenes crossfade every 10 seconds with a slow push in; labels draw themselves. A pause button is always available.
- Lab names scroll on their own and stop on hover.
- The highlight wipes in from the left.
- Labelling tool: the raw/labelled line sways and data types take turns every 9 seconds, until the visitor drags, picks or uses the slider.
- Research figure: one set of points rearranges itself for each theme.
- Samples: frames sit behind each other in time order; moving the clock lifts the front one away. It advances every 4 seconds until used.
- Access diagram: short dashes run along the lines towards Pulse and out to buyers.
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
