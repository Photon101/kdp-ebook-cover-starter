const WIDTH = 1600;
const HEIGHT = 2560;

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function paletteFor(cover, brand) {
  const colors = cover.palette?.length ? cover.palette : brand.palette;
  const fallback = ["#101820", "#f2f0ea", "#24c6a8", "#ff6b4a"];
  return [...colors ?? [], ...fallback].slice(0, 4);
}

function assertCover(cover, index) {
  for (const field of ["title", "subtitle", "author"]) {
    if (!cover[field] || typeof cover[field] !== "string") {
      throw new Error(`covers[${index}].${field} is required`);
    }
  }
}

export function normalizeBrief(input) {
  if (!input || typeof input !== "object") throw new Error("brief must be an object");
  if (!Array.isArray(input.covers) || input.covers.length === 0) throw new Error("brief.covers must be a non-empty array");
  const brand = {
    palette: input.brand?.palette?.length ? input.brand.palette : ["#101820", "#f2f0ea", "#24c6a8", "#ff6b4a"],
    type: input.brand?.type || "system sans-serif"
  };
  const covers = input.covers.map((cover, index) => {
    assertCover(cover, index);
    return {
      ...cover,
      slug: slugify(cover.slug || cover.title),
      palette: paletteFor(cover, brand)
    };
  });
  return {
    project: {
      client: input.project?.client || "Client",
      format: input.project?.format || "Kindle ebook cover",
      trim: input.project?.trim || `${WIDTH}x${HEIGHT}`,
      notes: input.project?.notes || ""
    },
    brand,
    covers
  };
}

function titleLines(title) {
  const words = title.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > 18 && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

function renderTitle(title, fill) {
  return titleLines(title).map((line, index) => {
    const y = 810 + index * 154;
    return `<text x="126" y="${y}" class="title" fill="${fill}">${escapeHtml(line)}</text>`;
  }).join("\n    ");
}

function renderPattern(cover, colors) {
  const [bg, paper, accent, warm] = colors;
  const seed = cover.title.length + cover.subtitle.length;
  const blocks = Array.from({ length: 9 }, (_, i) => {
    const x = 1010 + (i % 3) * 132;
    const y = 360 + Math.floor(i / 3) * 132;
    const opacity = (0.14 + ((seed + i) % 5) * 0.035).toFixed(2);
    return `<rect x="${x}" y="${y}" width="104" height="104" rx="18" fill="${i % 2 ? accent : warm}" opacity="${opacity}"/>`;
  }).join("\n    ");
  const lines = Array.from({ length: 7 }, (_, i) => {
    const y = 1720 + i * 78;
    return `<path d="M126 ${y} C 420 ${y - 130}, 560 ${y + 120}, 870 ${y - 20} S 1250 ${y + 110}, 1474 ${y - 32}" fill="none" stroke="${i % 2 ? accent : paper}" stroke-width="${i === 3 ? 10 : 4}" opacity="${i === 3 ? 0.55 : 0.24}"/>`;
  }).join("\n    ");
  return `
    <circle cx="1225" cy="520" r="322" fill="${paper}" opacity="0.055"/>
    <circle cx="1225" cy="520" r="205" fill="none" stroke="${accent}" stroke-width="10" opacity="0.58"/>
    <circle cx="1225" cy="520" r="90" fill="${warm}" opacity="0.72"/>
    ${blocks}
    <path d="M126 450 L520 210 L826 450 L520 690 Z" fill="none" stroke="${accent}" stroke-width="9" opacity="0.68"/>
    <path d="M190 450 L520 280 L760 450 L520 620 Z" fill="${paper}" opacity="0.035"/>
    ${lines}
    <rect x="126" y="2190" width="420" height="10" fill="${accent}"/>
    <rect x="126" y="2228" width="270" height="10" fill="${warm}"/>
  `;
}

export function renderCoverSvg(brief, cover) {
  const [bg, paper, accent, warm] = cover.palette;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="title desc">
  <title id="title">${escapeHtml(cover.title)} ebook cover</title>
  <desc id="desc">${escapeHtml(cover.theme || brief.project.format)}</desc>
  <style>
    .kicker { font: 700 38px Arial, Helvetica, sans-serif; letter-spacing: 0; text-transform: uppercase; }
    .title { font: 900 132px Arial, Helvetica, sans-serif; letter-spacing: 0; }
    .subtitle { font: 500 48px Arial, Helvetica, sans-serif; letter-spacing: 0; }
    .author { font: 800 42px Arial, Helvetica, sans-serif; letter-spacing: 0; text-transform: uppercase; }
    .small { font: 500 32px Arial, Helvetica, sans-serif; letter-spacing: 0; }
  </style>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${bg}"/>
  <rect x="72" y="72" width="1456" height="2416" rx="0" fill="none" stroke="${paper}" stroke-width="3" opacity="0.18"/>
  ${renderPattern(cover, cover.palette)}
  <text x="126" y="300" class="kicker" fill="${accent}">${escapeHtml(brief.project.format)}</text>
  ${renderTitle(cover.title, paper)}
  <foreignObject x="126" y="1260" width="720" height="260">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font: 500 48px Arial, Helvetica, sans-serif; line-height: 1.18; color: ${paper}; opacity: .86;">${escapeHtml(cover.subtitle)}</div>
  </foreignObject>
  <text x="126" y="2326" class="author" fill="${paper}">${escapeHtml(cover.author)}</text>
  <text x="126" y="2388" class="small" fill="${paper}" opacity="0.62">${escapeHtml(cover.mood || "cover direction")}</text>
</svg>
`;
}

export function renderReviewSheet(brief) {
  const cards = brief.covers.map((cover) => `
      <article>
        <img src="./${cover.slug}.svg" alt="${escapeHtml(cover.title)} cover">
        <h2>${escapeHtml(cover.title)}</h2>
        <p>${escapeHtml(cover.subtitle)}</p>
        <dl>
          <dt>Theme</dt><dd>${escapeHtml(cover.theme || "Not specified")}</dd>
          <dt>Mood</dt><dd>${escapeHtml(cover.mood || "Not specified")}</dd>
        </dl>
      </article>`).join("\n");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(brief.project.client)} Cover Review</title>
  <style>
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; background: #f5f2ec; color: #151515; }
    main { max-width: 1180px; margin: 0 auto; padding: 44px 24px 64px; }
    header { margin-bottom: 28px; }
    h1 { margin: 0 0 8px; font-size: 34px; }
    .meta { color: #5a554d; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 22px; }
    article { background: #fff; border: 1px solid #ddd6c9; border-radius: 8px; padding: 16px; }
    img { width: 100%; aspect-ratio: 10 / 16; object-fit: cover; background: #111; display: block; }
    h2 { font-size: 20px; margin: 16px 0 8px; }
    p { line-height: 1.5; }
    dl { display: grid; grid-template-columns: 76px 1fr; gap: 8px; font-size: 14px; }
    dt { font-weight: 700; }
    dd { margin: 0; color: #4e4840; }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>${escapeHtml(brief.project.client)} Cover Review</h1>
      <div class="meta">${escapeHtml(brief.project.format)} · ${escapeHtml(brief.project.trim)}</div>
    </header>
    <section class="grid">
${cards}
    </section>
  </main>
</body>
</html>
`;
}

export function renderProductionNote(brief) {
  const covers = brief.covers.map((cover) => `- \`${cover.slug}.svg\`: ${cover.title} — ${cover.mood || "cover direction"}`).join("\n");
  return `# ${brief.project.client} Cover Production Note

Format: ${brief.project.format}
Target trim: ${brief.project.trim}

## Exports

${covers}

## Review Checklist

- Confirm title, subtitle, author, and series text.
- Pick one visual direction before requesting detailed refinements.
- Check KDP trim, bleed, and minimum text visibility for the final marketplace.
- Export PNG/PDF from Chrome only after the final trim and copy are approved.

## Notes

${brief.project.notes || "No extra notes supplied."}
`;
}

export const COVER_SIZE = { width: WIDTH, height: HEIGHT };
