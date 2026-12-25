---
name: Pulse Data
description: White page, dusk photography, serif headlines and purple annotation boxes.
colors:
  page: "#FFFFFF"
  mist: "#F4F5FA"
  ink: "#0E1526"
  soft: "#566077"
  line: "#DFE2EC"
  navy: "#0B2347"
  violet: "#6A35F2"
  violet-light: "#A88BFF"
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

The founder's brand banner sets the world: a worker at dusk, a serif headline, and a purple box drawn round the thing that matters, as if a model had just labelled it. Photography is deep blue and cinematic; the page around it is plain white.

## Named rules

- **The label box is the signature.** One `.ann` box per section at most, on the words that matter. White square handles, 2px violet border, light violet fill.
- **Violet means "labelled" or "selected".** Annotation boxes, the active region, the submit button. Nothing else.
- **Two-voice headings.** Roman serif, then italic for the turn. The scroll statement is the one large sans line.
- **Mono is only for label names** such as `hard_hat`.
- **Photos are scene-setting.** Never caption brand images as partner-site footage.

## Motion

- Hero: two scenes crossfade every 10 seconds with a slow push in; labels draw themselves. A pause button is always available.
- Lab names scroll on their own and stop on hover.
- Statement words light up with scroll, then the box draws.
- Tool cards: one typed reply, one playhead, pulsing thin spots.
- The globe glides between regions with damping.
- The nav hides on scroll down and returns on scroll up.
- All of it is off or static under reduced motion.

## Do not

- Add customer logos, testimonials, prices or volumes until they are real.
- Use inline styles or scripts; the CSP forbids them.
