# KDP Ebook Cover Starter

Dependency-free starter for creating Kindle/KDP-style ebook cover concepts from a structured brief. It outputs print-ratio SVG covers, a client review contact sheet, and a concise production note.

This is the proof layer for paid minimalist nonfiction cover packs, AI/cyber/business ebook concepts, and fast KDP listing refreshes. It is intentionally small: no paid APIs, no stock images, no hidden fonts, and no design-tool lock-in.

## Good Fit

- Minimalist nonfiction ebook covers for Kindle, Gumroad, lead magnets, or PDF reports.
- Business, AI, cyber risk, future-of-work, software, strategy, or technical themes.
- 2-5 cover directions with title, subtitle, author, series, and palette variants.
- Buyer review sheets that make comparison and revision decisions easy.

## Quick Start

```bash
npm test
npm run demo
```

The demo writes:

- `examples/dist/insurance-innovation.svg`
- `examples/dist/cyber-risk-playbook.svg`
- `examples/dist/ai-transformation-field-guide.svg`
- `examples/dist/review-sheet.html`
- `examples/dist/production-note.md`

## Input Shape

The input JSON accepts:

- `project`: client, format, trim size, and notes.
- `brand`: optional palette and typography hints.
- `covers`: title, subtitle, author, theme, mood, and palette per concept.

## Deliverable Format

A paid handoff can include:

- KDP-ratio SVG covers ready for browser export.
- PNG/PDF exports printed from Chrome at the buyer's target size.
- A review sheet with all concepts side by side.
- Production notes covering dimensions, palette, typography, and revision prompts.

## Not Included

- No trademarked marks or copied artwork.
- No copyrighted stock imagery.
- No guarantee of KDP acceptance without checking the buyer's final trim, bleed, and marketplace rules.
