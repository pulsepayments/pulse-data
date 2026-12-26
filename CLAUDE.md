# Pulse Data website

Static marketing site: `index.html` with `site.css`, `site.js`, `lab.js` (canvas figures), `tunnel.js` (WebGL tunnel) and `theme.js` (dark/light choice), plus `assets/`. No build step. `labs.html` and `sellers.html` still use the old look (`styles.css`, `main.js`).

## Sources of truth
- `PRODUCT.md`: who the site is for and which claims are true. Never invent numbers, prices, customers or locations beyond what it lists.
- `DESIGN.md`: the visual system: dark and light themes, dusk photography, serif headlines, lit violet italics. Follow its named rules.
- `.impeccable/surfaces/index-html.md`: the landing page's direction contract.

## How to work here
- Do design work in one agent loop, with skills loaded progressively, rather than splitting it across many subagents (see "Building agents: When to fold subagents into your main agent loop" on claude.com). Bring in a subagent only for genuinely independent, parallel work.
- Design: use the `impeccable` skill (`/impeccable critique`, `polish`, `audit`). Run `.claude/skills/impeccable/scripts/impeccable detect --json index.html site.css` after UI changes.
- Motion: use `emil-design-eng`, `animate` and `review-animations`. Motion is listed in `DESIGN.md`; keep it to those.
- Planning larger changes: use `plan-council`.
- Security: keep the CSP strict (no inline scripts, handlers or style attributes) and follow `SECURITY.md`. Run `/security-review` before shipping changes.

## Verifying
Serve locally with `python3 -m http.server 8000`, then check at 1440px and 390px widths in both themes. There must be no horizontal page scroll and no console errors.
