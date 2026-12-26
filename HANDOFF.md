# Handoff

Work happens on `claude/hopeful-volta-xq72bj`. The live site deploys from `claude/inspiring-goldberg-xsldqr`: don't push there without the founder's say-so.

## What the founder wants
- A premium page that isn't too long, dark by default with a light theme. Black mixed with purple; plain black, navy and green were all rejected.
- Real, cinematic photography. The founder finds the drawn figures and current images weak.
- A broad view: healthcare, maritime, film and logistics as well as heavy industry.
- Plain, confident copy with a vision for the future.
- No tie to Russia anywhere, including signs, flags and maps.

## Already rejected
Boxes behind words, rotated or drifting sample tiles, roll-up shutters, a photo with a list of promises, a fill-in-the-blank project sentence, "built for one client", saying Pulse trains its own models, sound as the entertainment data, a pause button on the hero.

## Images needed
Shared look: cinematic documentary photography, full-frame camera, 35mm lens, natural skin and real wear on clothes and tools. Dusk or low light, near-black shadows, deep indigo and violet, one warm amber light. No text, logos, flags, watermarks, neon, sci-fi effects or posed smiling. Landscape 3:2, highest quality.

| Save as `assets/` | Used in | Scene |
|---|---|---|
| `hero-port.webp` | Top of the page | Container port just after sunset. Dock worker in a worn white helmet with a small camera on it, lower centre, chest up, looking right. Soft cranes behind. Top half is empty indigo sky. |
| `film-dancer.webp` | Pulse Studio, film footage | Dancer at the top of a leap on a dark film set, full body, trailing red silk. Strong backlight through haze, wet black floor. |
| `field-mining.webp` | What would you solve first? | Miner in a rock tunnel from behind, headlamp beam through dust. |
| `field-health.webp` | same | Lab scientist's gloved hands with a small glass sample under a warm lamp. |
| `field-maritime.webp` | same | Deckhands hauling a wet mooring rope in heavy rain at dusk. |
| `field-infrastructure.webp` | same | Engineer with a torch inspecting a pipeline across an empty landscape. |
| `field-oil.webp` | same | Two workers guiding a heavy pipe on a rig floor at night. |
| `field-manufacturing.webp` | same | Skilled hands making a fine adjustment to a machine. |
| `field-logistics.webp` | same | Worker moving a pallet through a tall dark warehouse aisle. |
| `post-internet.webp` | Article cover | One lit doorway in a huge dark industrial building, far away. |
| `post-glove.webp` | Article cover | Worn leather glove on a steel bench, lit from one side. |
| `post-night.webp` | Article cover | Workers talking at a site entrance at night, faces not recognisable. |

Entertainment and media can reuse the dancer.

### When adding them
- Make the port, dancer and miner first and get the founder's OK on the look before the rest.
- Keep files small: WebP, about 2000px wide for the hero and 1600px for the others. Each generated image gets a `.json` note beside it, like the existing ones.
- The hero has two scenes with labels drawn over them in `index.html`; a new port image means repositioning those labels.
- The film turns its picture into points, with `ids` marking the dancer, silk and light in `lab.js`. A new dancer image needs new outlines there.
- The eight sample frames and `mine-drill.webp` are real footage and are described that way. Never replace them with generated images, and never caption a generated image as real or as a partner site.

## Waiting on the founder
- Approval of the three articles and the three tool ideas.
- Whether "a fraction of what we hold" is accurate.
- A form backend: the request form doesn't send yet.
- Logo permissions for the "Made for researchers at" strip.
