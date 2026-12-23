#!/usr/bin/env node
/**
 * Renders the original AshviTech artwork for /insights/who-controls-intelligence.
 * Same visual language as "First Move" (Insights #001): Paper ground, flat circles
 * and lines, one teal accent. Teal marks only; never teal text.
 * Usage: node scripts/insights-visuals/who-controls-intelligence/render.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../../../public/insights/who-controls-intelligence");
const BG = "#F8F9FD", BLUE = "#003876", TEAL = "#00CDB8", NAVY = "#021336";
const SERIF = `font-family="Newsreader, Georgia, serif" font-weight="500" style="font-variation-settings:'opsz' 72"`;
const SANS = `font-family="Inter, sans-serif"`;
const dot = (x, y, r = 28, fill = BLUE) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (x1, y1, x2, y2, w = 6, c = NAVY, extra = "") =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;

/** One building: a ceiling with something above it, a doorway, and a ground line that is cut. */
const building = `
  ${line(-420, 330, 330, 330)}
  ${line(400, 330, 620, 330, 6, BLUE, 'opacity=".28"')}
  <path d="M-250 330V-190H270V160" stroke="${NAVY}" stroke-width="6" fill="none"/>
  ${line(-250, -10, 270, -10, 5, BLUE, 'stroke-dasharray="14 12"')}
  ${dot(150, -100, 44, TEAL)}
  ${dot(-150, 283, 44)}${dot(-30, 283, 44)}${dot(90, 283, 44)}
  <circle cx="470" cy="283" r="42" fill="none" stroke="${BLUE}" stroke-width="4" stroke-dasharray="10 9"/>`;

const label = (cx, a, b) => `
  <text x="${cx}" y="440" text-anchor="middle" ${SERIF} font-size="56" fill="${NAVY}">${a}</text>
  <text x="${cx}" y="500" text-anchor="middle" ${SANS} font-size="38" fill="${BLUE}">${b}</text>`;

const mechanisms = `
  ${line(400, 90, 400, 500, 2, BLUE, 'opacity=".16"')}${line(800, 90, 800, 500, 2, BLUE, 'opacity=".16"')}
  ${line(70, 330, 330, 330, 2, BLUE, 'opacity=".3"')}
  ${[120, 200, 280].map((x) => line(x, 330, x, 200, 2, BLUE, 'opacity=".45"') + dot(x, 194)).join("")}
  ${line(70, 156, 330, 156)}${dot(200, 100, 28, TEAL)}
  ${line(470, 330, 730, 330, 2, BLUE, 'opacity=".3"')}
  ${line(620, 70, 620, 244)}${dot(500, 302)}${dot(568, 302)}${dot(690, 302, 28, TEAL)}
  ${line(870, 220, 960, 220)}${dot(890, 220)}${dot(960, 220, 9, NAVY)}
  ${line(960, 220, 1024, 158)}${dot(1040, 220, 9, NAVY)}${line(1040, 220, 1082, 220, 6, BLUE, 'opacity=".28"')}
  <circle cx="1110" cy="220" r="27" fill="none" stroke="${BLUE}" stroke-width="3" stroke-dasharray="8 7"/>
  ${label(200, "The ceiling", "what it will do")}${label(600, "The door", "who gets in")}${label(1000, "The switch", "whether it lasts")}`;

const day = (d) => 90 + (d - 9) * 44.35; // 9 June = 9 ... 1 July = 31
const eighteen = `
  ${line(90, 290, day(12), 290)}${line(day(31), 290, 1130, 290)}
  ${line(day(12), 290, day(31), 290, 3, BLUE, 'opacity=".35" stroke-dasharray="3 12"')}
  ${dot(day(12), 290, 18, NAVY)}
  <circle cx="${day(26)}" cy="290" r="16" fill="${BG}" stroke="${BLUE}" stroke-width="5"/>
  ${dot(day(31), 290, 18, TEAL)}
  ${line(day(12), 262, day(12), 200, 2, BLUE)}${line(day(26), 264, day(26), 200, 2, BLUE)}${line(day(31), 318, day(31), 372, 2, BLUE)}
  <text x="90" y="122" ${SERIF} font-size="52" fill="${NAVY}">12 June</text>
  <text x="90" y="174" ${SANS} font-size="36" fill="${BLUE}">Both models off</text>
  <text x="1130" y="122" text-anchor="end" ${SERIF} font-size="52" fill="${NAVY}">26 June</text>
  <text x="1130" y="174" text-anchor="end" ${SANS} font-size="36" fill="${BLUE}">Some US groups approved</text>
  <text x="90" y="438" ${SERIF} font-size="96" fill="${NAVY}">18 days</text>
  <text x="90" y="492" ${SANS} font-size="36" fill="${BLUE}">of export controls</text>
  <text x="1130" y="430" text-anchor="end" ${SERIF} font-size="52" fill="${NAVY}">1 July</text>
  <text x="1130" y="482" text-anchor="end" ${SANS} font-size="36" fill="${BLUE}">Fable 5 back worldwide</text>`;

const og = `
  <text x="64" y="75" ${SANS} font-size="23" font-weight="600" fill="${NAVY}">AshviTech <tspan fill="${BLUE}" font-weight="400">/ Insights</tspan></text>
  <path d="M64 103H1136M64 531H1136" stroke="${BLUE}" opacity=".18"/>
  <text x="64" y="161" ${SANS} font-size="17" letter-spacing="3" fill="${BLUE}">RESEARCH / 001</text>
  <text ${SERIF} font-size="70" fill="${NAVY}"><tspan x="64" y="262">Who controls</tspan><tspan x="64" y="338">intelligence?</tspan></text>
  <text ${SANS} font-size="27" fill="${NAVY}"><tspan x="64" y="412">What Anthropic and OpenAI</tspan><tspan x="64" y="450">just showed India</tspan></text>
  <text x="64" y="574" ${SANS} font-size="19" fill="${BLUE}">Apoorv Agrawal · AshviTech Research</text>
  <text x="1136" y="574" text-anchor="end" ${SANS} font-size="19" fill="${BLUE}">ashvi.tech/insights</text>
  <g transform="translate(850 290) scale(.46)">${building}</g>`;

const jobs = [
  ["hero-16x9", "webp", 1600, 900, 1, `<g transform="translate(700 390) scale(1.08)">${building}</g>`],
  ["hero-4x3-mobile", "webp", 1200, 900, 1, `<g transform="translate(510 400) scale(.98)">${building}</g>`],
  ["og-1200x630", "png", 1200, 630, 1, og],
  ["mechanisms", "webp", 1200, 560, 2, mechanisms],
  ["eighteen-days", "webp", 1200, 550, 2, eighteen],
];

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [name, ext, w, h, dpr, body] of jobs) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${BG}"/>${body}</svg>`;
    fs.writeFileSync(path.join(here, `${name}.svg`), svg);
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await page.setContent(
      `<!doctype html><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Newsreader:opsz,wght@6..72,400..600&display=block" rel="stylesheet"><style>html,body{margin:0;background:${BG}}svg{display:block}</style>${svg}`,
      { waitUntil: "networkidle" },
    );
    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family));
    if (body.includes("<text") && !(fonts.some((f) => /Newsreader/.test(f)) && fonts.some((f) => /Inter/.test(f)))) {
      throw new Error(`Brand fonts did not load for ${name}`);
    }
    const png = await page.screenshot({ type: "png" });
    if (ext === "png") {
      fs.writeFileSync(path.join(out, `${name}.png`), png);
    } else {
      // Encode WebP in the browser, so no extra image library is needed.
      const b64 = await page.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        c.getContext("2d").drawImage(img, 0, 0);
        return c.toDataURL("image/webp", 0.92).split(",")[1];
      }, `data:image/png;base64,${png.toString("base64")}`);
      fs.writeFileSync(path.join(out, `${name}.webp`), Buffer.from(b64, "base64"));
      fs.writeFileSync(path.join(here, `.${name}.review.png`), png);
    }
    await page.close();
    console.log("ok", name, w * dpr, h * dpr);
  }
} finally {
  await browser.close();
}
