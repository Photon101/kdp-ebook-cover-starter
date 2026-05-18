import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBrief, renderCoverSvg, renderProductionNote, renderReviewSheet, COVER_SIZE } from "../src/cover-core.mjs";

const brief = normalizeBrief({
  project: { client: "Test Client", format: "Kindle ebook cover", trim: "1600x2560" },
  covers: [
    {
      title: "AI Risk Manual",
      subtitle: "Practical controls for automated teams",
      author: "S. Ingle",
      theme: "signal grid",
      mood: "precise"
    }
  ]
});

test("normalizes required cover data", () => {
  assert.equal(brief.covers[0].slug, "ai-risk-manual");
  assert.equal(brief.covers[0].palette.length, 4);
});

test("renders KDP-ratio SVG with accessible metadata", () => {
  const svg = renderCoverSvg(brief, brief.covers[0]);
  assert.match(svg, /width="1600"/);
  assert.match(svg, /height="2560"/);
  assert.match(svg, /<title id="title">AI Risk Manual ebook cover/);
  assert.match(svg, /Practical controls for automated teams/);
  assert.equal(COVER_SIZE.width / COVER_SIZE.height, 0.625);
});

test("renders review and production handoff surfaces", () => {
  const html = renderReviewSheet(brief);
  const note = renderProductionNote(brief);
  assert.match(html, /Test Client Cover Review/);
  assert.match(html, /ai-risk-manual.svg/);
  assert.match(note, /Review Checklist/);
});

test("rejects malformed briefs", () => {
  assert.throws(() => normalizeBrief({ covers: [{}] }), /covers\[0\]\.title is required/);
});
