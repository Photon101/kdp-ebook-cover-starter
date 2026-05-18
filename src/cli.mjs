#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { normalizeBrief, renderCoverSvg, renderProductionNote, renderReviewSheet } from "./cover-core.mjs";

function usage() {
  console.log("Usage: node src/cli.mjs <brief.json> --out <directory>");
}

function argValue(args, flag) {
  const index = args.indexOf(flag);
  return index === -1 ? undefined : args[index + 1];
}

async function main() {
  const [briefPath, ...args] = process.argv.slice(2);
  const outDir = argValue(args, "--out") || "examples/dist";
  if (!briefPath || briefPath === "--help" || briefPath === "-h") {
    usage();
    return;
  }

  const brief = normalizeBrief(JSON.parse(await readFile(briefPath, "utf-8")));
  await mkdir(outDir, { recursive: true });

  for (const cover of brief.covers) {
    await writeFile(join(outDir, `${cover.slug}.svg`), renderCoverSvg(brief, cover), "utf-8");
  }
  await writeFile(join(outDir, "review-sheet.html"), renderReviewSheet(brief), "utf-8");
  await writeFile(join(outDir, "production-note.md"), renderProductionNote(brief), "utf-8");

  console.log(JSON.stringify({
    outDir,
    covers: brief.covers.map((cover) => `${cover.slug}.svg`),
    reviewSheet: "review-sheet.html",
    productionNote: "production-note.md"
  }, null, 2));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
