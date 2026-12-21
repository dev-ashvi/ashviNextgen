#!/usr/bin/env node
/**
 * Renders `og-1200x630.svg` to `public/insights/proactive-ai-agents/og-1200x630.png`
 * using AshviTech's real Newsreader (opsz 72, weight 500) and Inter web fonts,
 * preserving the exact approved Visual System V1.0 composition (1200×630).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..", "..");
const svgPath = path.join(__dirname, "og-1200x630.svg");
const outPath = path.join(
  repoRoot,
  "public",
  "insights",
  "proactive-ai-agents",
  "og-1200x630.png",
);

const svgMarkup = fs.readFileSync(svgPath, "utf8");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500&display=swap" rel="stylesheet" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #F8F9FD;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }
  svg {
    display: block;
    width: 1200px;
    height: 630px;
  }
</style>
</head>
<body>${svgMarkup}</body>
</html>`;

async function run() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const loadedFonts = await page.evaluate(() =>
      Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => `${f.family} (${f.weight})`),
    );

    if (!loadedFonts.some((f) => /Newsreader/i.test(f))) {
      throw new Error(
        `Newsreader font did not load for OG render. Loaded fonts: ${loadedFonts.join(", ")}`,
      );
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await page.screenshot({
      path: outPath,
      type: "png",
      clip: { x: 0, y: 0, width: 1200, height: 630 },
    });

    console.log(
      JSON.stringify(
        {
          output: outPath,
          dimensions: "1200x630",
          loadedFonts: Array.from(new Set(loadedFonts)),
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
