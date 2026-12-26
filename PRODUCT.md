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

Pulse Data collects and labels physical-world data from hard-to-reach sites for AI training. Success is a buyer requesting a sample or a quote.

## Positioning

The site's story, in the founder's words (December 2026): Pulse has **exclusive access to datasets from the hardest-to-reach sites and companies in the world**. Pulse carries out its own research to build **bespoke solutions for institutional clients**. The page opens with a vision: humanity's hardest problems are waiting on data; the most valuable data is trapped in places that don't know what it's worth; Pulse builds the bridge between them and the models that could solve those problems. Never write "built for one client": Pulse does its own research into what models need next, and offers bespoke projects on top.

Access through a network of family offices that own operating companies in remote, industrial locations, all of which already serve large clients. Because Pulse Data is that close to the sites and their owners, it can install whatever capture devices a buyer needs on site, while keeping collection ethical and the resulting data clean and ready to train on.

## Operating Context

Pulse works across each region. The marked places are examples the founder wants emphasised, never the full list, and the site says so.

Regions, set by the founder (December 2026): Africa, US, LatAm, Asia (marked: Bangladesh, India, Singapore, Thailand), Middle East (marked: Qatar, UAE), Europe (marked: UK).

- **Russia is out.** The founder wants no tie to it anywhere on the site. The globe never highlights it, nor countries under broad sanctions (Belarus, Iran, Syria, North Korea, Cuba).
- Confirmed site types: mines and foundries in Africa; manufacturing and packaging in Asia. Site types for the other regions are not confirmed, so the site doesn't name any.

## What we sell

From the investor deck: video footage; sensor streams (depth, motion, force, machine telemetry); operational data (shifts, throughput, maintenance logs); non-confidential site plans; 3D scans. Buyers: frontier AI labs, robotics and humanoid labs, industrial AI teams. Everything is agreed with the owner, consented and anonymised. The deck's prices, market figures and owner revenue share are not for the public site.

## Research

Frame research as serving clients: study what a client's model can't do, run experiments, build the dataset for them. **Don't say on the site that Pulse trains its own models**: the founder dropped that line because labs are customers. No model names, results, papers or team are confirmed.

The three articles in `research.html` were drafted for the founder at their request. They are opinion pieces with no data, results or named authors. The founder still has to approve them; add no claims of findings until there are some.

## The library

Eight real frames are public. The founder says Pulse holds far more, so the page shows sealed tiles for the fields and data types confirmed in this file and says most of it never goes online. Never put a number on it, and never invent dataset names.

## Fields

Each field is shown as a "What if" question about what its data could make possible. They are ambitions, not claims.

The founder wants a broad horizon, not industrial data alone, and confirmed (December 2026) that Pulse already operates in all of these: mining and metals, manufacturing, oil and gas, infrastructure, healthcare and bio, maritime, logistics, entertainment and media.

Agriculture was dropped because its only sites were in Russia; infrastructure comes from the deck's network list. The task examples under each field on the site (for example "Wet decks, moving loads") are illustrative wording and still need the founder's check.

## Planned tools (not built yet)

Shown on the site as "in development", with example data. Remove that note only when each one ships.

- **Site scout:** describe a moment a model should have seen, and it searches the network for the place where it happens.
- **Breaking point:** run a model against conditions it has never met and see where it fails.
- **Second take:** turn a real shift into a scene a model can practise in, with light, tool or load changed.

## The film (internal tool preview)

A short film inside a tool called Studio shows raw data becoming training data in five chapters: raw, rebuilt in depth, taken apart, explained, ready to learn from. It runs on site video, a medical scan and film footage. **The entertainment data is video, not sound.** The drilling frame is real; its depth, signals and labels are illustrated, and the scan and the dancer are drawn in code. Keep the caption that says so. Under the film, "What it could lead to" names a hope for each kind of data. Keep those lines as "could": they are not results. There is no patient data on the site.

## Lab names

The strip reads "Made for researchers at:" (the founder's wording, December 2026). The founder confirmed (December 2026) that Pulse works with individual researchers who work at these organisations, not with the organisations themselves. Keep "researchers at"; never shorten it to "trusted by OpenAI" or call them customers. Logos in `assets/logos/` are the official marks in one colour; most of these organisations ask for permission before their logo is used.

## Capabilities and Constraints

- Data collection on partner sites, with any type of capture device installed to the buyer's spec.
- Data labelling.
- Ethical collection (consent) and clean, training-ready data are core commitments.
- Undecided: pricing, minimum orders, delivery formats, licence terms, capacity, and site counts. Do not state these as facts.

## Brand Commitments

- Name: Pulse Data.
- Visual direction from the founder (December 2026): a dark colour with depth that is not pure black, chosen by the designer (black with violet light), and white for devices in light mode, with a toggle; dusk-blue worker photography; serif headlines with italics; solid violet highlights; a glass pill nav that hides on scroll. The Linear/Lemni dark page and the cream, slate and black mockups, a plain black page the navy-to-plum gradient and a petrol green were all rejected.

## Evidence on Hand

- One underground mining frame: an egocentric view of a hand-held rock drill, hi-vis sleeves and gloves, timestamped 25/11/2026 08:42:17 (`assets/mine-drill.webp`). Provided by the founder for use as a sample dataset frame.
- Eight helmet-camera frames supplied by the founder and shown in the samples wall: drilling, casting finishing, casting clean-up, product inspection, wrapping line, carton sealing, dispatch scanning, load securing. There are none yet for healthcare, maritime or entertainment; never fill that gap with generated images presented as footage.
- No customers, testimonials, case studies, volumes, prices, or benchmarks yet. Do not fabricate them.
- Seller payout rates and referral/affiliate terms on `sellers.html` are EXAMPLE figures the founder asked for, based on published 2026 market rates for accepted footage ($6–25/h for egocentric recording, $10–50/h on footage marketplaces). They are labelled as examples on the page and must be replaced with real terms before they are relied on. Rates live in `SELLER_RATES` in `main.js` and the rate table in `sellers.html`.

## Product Principles

1. Access is the product: show the sites, not abstractions about data.
2. Never claim numbers or customers that do not exist yet.
3. Ethics and data cleanliness are stated plainly and specifically.
4. Speak to labs and industrial teams in their own terms.
