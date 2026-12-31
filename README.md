# Bloom Atelier — Flowers & Gifts

A responsive florist website with a seasonal bouquet collection, a custom bouquet builder, and a delivery planning workflow.

**Live website:** https://bloom-atelier-floral-studio.netlify.app/

## Features

- Three signature bouquets and editable flower quantities
- Live itemised pricing with wrapping and delivery options
- Date validation and an optional gift note
- Saved bouquet plans, editing, downloads and removal
- Browser-local persistence, responsive layouts and keyboard-accessible controls
- Original illustrative photography and self-hosted fonts

## Run locally

Open `dist/index.html` in a browser or run:

```bash
cd dist
python3 -m http.server 8080
```

Open http://localhost:8080. No packages, API keys or build tools are required.

The product imagery is illustrative; the actual selected stems are listed in the builder. Prices, delivery zones and dates form an example shop workflow, not live florist inventory or confirmed delivery. Plans are stored locally; no orders or payments are transmitted. Font license files are in `dist/assets`.
