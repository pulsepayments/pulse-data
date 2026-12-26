# Pulse Data landing page

The landing page for Pulse Data, a physical-world AI data collection and labelling company. It's plain HTML, CSS and JS with no build step.

## View it locally

Serve the folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

You can also double-click `index.html`, but some browsers block the stylesheet and script over `file://` because of the security policy, so serving it is more reliable.

## Files

| File | What it is |
|---|---|
| `index.html` | The main landing page |
| `labs.html` | Landing page for lab partners (data buyers) |
| `sellers.html` | Landing page for data sellers, with the earnings estimator |
| `site.css`, `site.js` | Styles and behaviour for the main landing page |
| `lab.js` | The vision, film, research and field figures, drawn on canvas |
| `tunnel.js` | The tunnel in the access section, drawn with WebGL |
| `research.html` | Three articles, linked from the landing page |
| `theme.js` | Applies the visitor's saved dark or light choice before the page paints |
| `assets/logos/` | Logos for the research strip, in one colour |
| `assets/globe.js` | The network globe, built from `tools/globe/` |
| `styles.css` | Styles for `labs.html` and `sellers.html` |
| `main.js` | Behaviour for `labs.html` and `sellers.html` |
| `_headers` | Security headers for Netlify or Cloudflare Pages |
| `PRODUCT.md`, `DESIGN.md` | Product facts and the design system |
| `SECURITY.md` | Security measures and the checklist for connecting the form |
| `.claude/skills/` | Design, motion and planning skills for Claude Code |

## Before launch

- **Connect the form.** Set `FORM_ENDPOINT` in `site.js` (it tells visitors nothing was sent until then), see the `TODO` in `main.js` for the other pages, and the checklist in `SECURITY.md`.
- **Add real proof as it arrives.** The page deliberately has no stats, prices or customer names. Add them only when they're real.
- **Bigger hero images or a video.** The two hero scenes are 2000px wide or less.
- **Build the tools.** The three tool cards are previews, marked as in development.

See `DESIGN.md` for the design system.

