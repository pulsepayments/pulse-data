# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS with no build step, served by Cloudflare (see DEPLOY.md).

## Users

Two buyer groups, weighted equally:

- **Robotics and VLA / world-model labs** that need real-world egocentric and manipulation data beyond lab and kitchen footage.
- **Industrial AI and computer-vision teams** building safety, inspection, and process models who need footage and sensor data from real production floors.

Both are evaluating whether a data vendor can reach real industrial environments, deliver clean, consented, well-labelled data, and fit their training stack.

## Product Purpose

Pulse Data collects and labels physical-world data from hard-to-reach industrial sites for AI training. Success is a buyer requesting a sample or a quote.

## Positioning

Access through a network of family offices that own operating companies in remote, industrial locations, all of which already serve large clients. Because Pulse Data is that close to the sites and their owners, it can install whatever capture devices a buyer needs on site, while keeping collection ethical and the resulting data clean and ready to train on.

## Operating Context

Confirmed site types and regions in the partner network:

- Mines and foundries in Africa
- Packaging businesses in India
- Manufacturing businesses in Asia
- Farms in Russia
- Oil and gas infrastructure (pipe yard frame supplied by the founder)

## Fields

The founder wants a broad horizon, not industrial data alone, and confirmed (December 2026) that Pulse already operates in all of these: mining and metals, manufacturing, oil and gas, agriculture, healthcare and bio, maritime, logistics, entertainment and media.

The task examples under each field on the site (for example "Mooring, lashing, deck work") are illustrative wording and still need the founder's check.

## Planned tools (not built yet)

Shown on the site as "in development", with example data. Remove that note only when each one ships.

- **Plain-language briefs:** describe where a model fails, get a capture plan.
- **Blind-spot maps:** see which tasks and conditions a training set is missing.
- **One-clock sync:** video, motion, force and audio on one timeline.

## Lab names

Pulse has no relationship with the organisations in the "Following the research at" strip. The founder asked for "Trusted by researchers at"; it was not used because it isn't true yet. Switch the wording only when researchers at those organisations really use Pulse, and list only those ones. The logos in `assets/logos/` are the official marks in one colour; most of these organisations ask for permission before their logo is used.

## Capabilities and Constraints

- Data collection on partner sites, with any type of capture device installed to the buyer's spec.
- Data labelling.
- Ethical collection (consent) and clean, training-ready data are core commitments.
- Undecided: pricing, minimum orders, delivery formats, licence terms, capacity, and site counts. Do not state these as facts.

## Brand Commitments

- Name: Pulse Data.
- Visual direction from the founder (December 2026): dark page by default and white for devices in light mode, with a toggle; dusk-blue worker photography; serif headlines with italics; solid violet highlights; a glass pill nav that hides on scroll. The Linear/Lemni dark page and the cream, slate and black mockups were all rejected.

## Evidence on Hand

- One underground mining frame: an egocentric view of a hand-held rock drill, hi-vis sleeves and gloves, timestamped 25/11/2026 08:42:17 (`assets/mine-drill.webp`). Provided by the founder for use as a sample dataset frame.
- Eight helmet-camera frames supplied by the founder and shown in the sample dataset wall: drilling, casting finishing, casting clean-up, product inspection, wrapping line, carton sealing, dispatch scanning, load securing. There are none yet for healthcare, maritime or entertainment; never fill that gap with generated images presented as footage.
- No customers, testimonials, case studies, volumes, prices, or benchmarks yet. Do not fabricate them.
- Seller payout rates and referral/affiliate terms on `sellers.html` are EXAMPLE figures the founder asked for, based on published 2026 market rates for accepted footage ($6–25/h for egocentric recording, $10–50/h on footage marketplaces). They are labelled as examples on the page and must be replaced with real terms before they are relied on. Rates live in `SELLER_RATES` in `main.js` and the rate table in `sellers.html`.

## Product Principles

1. Access is the product: show the sites, not abstractions about data.
2. Never claim numbers or customers that do not exist yet.
3. Ethics and data cleanliness are stated plainly and specifically.
4. Speak to labs and industrial teams in their own terms.
