#!/usr/bin/env node
/**
 * Artwork, charts and the guide PDF for /insights/agent-identity-career.
 * Paper ground, flat circles and lines, one teal accent (teal marks only, never teal text).
 * Usage: node scripts/insights-visuals/agent-identity-career/render.mjs <editorial folder>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(process.argv[2] ?? "");
const out = path.resolve(here, "../../../public/insights/agent-identity-career");
const BG = "#F8F9FD", BLUE = "#003876", TEAL = "#00CDB8", NAVY = "#021336";
const SERIF = `font-family="Newsreader, Georgia, serif" font-weight="500"`;
const SANS = `font-family="Inter, sans-serif"`;
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Newsreader:opsz,wght@6..72,400..600&display=block" rel="stylesheet">`;
const dot = (x, y, r = 28, fill = BLUE) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ring = (x, y, r, c = BLUE) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BG}" stroke="${c}" stroke-width="4"/>`;
const line = (x1, y1, x2, y2, w = 4, c = NAVY, extra = "") => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`;
const text = (x, y, s, size = 30, fill = NAVY, font = SANS, anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" ${font} font-size="${size}" fill="${fill}">${s}</text>`;

/** One person, three hops, read top to bottom so it stays legible on a phone. */
const hops = [["You", "give permission"], ["Your agent", "acts for you"], ["Second agent", "asked by yours"], ["Tool", "must check all three"]];
const delegation = `${text(28, 60, "Who is acting, and for whom?", 34, NAVY, SERIF, "start")}${line(90, 150, 90, 540, 3, BLUE, 'opacity=".35"')}
  ${hops.map(([a, b], i) => { const y = 150 + i * 130; return ring(90, y, 48) + dot(90, y, 28 - i * 5, TEAL) + text(170, y - 4, a, 34, NAVY, SERIF, "start") + text(170, y + 34, b, 24, BLUE, SANS, "start"); }).join("")}
  ${text(28, 640, "Rights should never grow along the way.", 24, BLUE, SANS, "start")}`;

const steps = [["Discover", "find the agents"], ["Register", "name an owner"], ["Authenticate", "prove identity"], ["Authorise", "limit actions"], ["Observe", "record use"], ["Revoke", "stop access"], ["Retire", "remove it"]];
const lifecycle = `${text(28, 60, "The life of an agent identity", 34, NAVY, SERIF, "start")}${line(60, 130, 60, 634, 3, BLUE, 'opacity=".35"')}
  ${steps.map(([a, b], i) => { const y = 130 + i * 84; return (i === 5 ? dot(60, y, 22, TEAL) : ring(60, y, 22)) + text(110, y + 10, a, 30, NAVY, SERIF, "start") + text(340, y + 9, b, 23, BLUE, SANS, "start"); }).join("")}`;

/** Who the agent is, what it may do, what happened. Vertical so it reads on a phone. */
const box = (y, title, sub, strong = false) => `<rect x="40" y="${y}" width="600" height="92" rx="12" fill="#FFFFFF" stroke="${strong ? TEAL : BLUE}" stroke-width="${strong ? 5 : 2}"/>${text(340, y + 40, title, 28, NAVY, SERIF)}${text(340, y + 70, sub, 20, BLUE)}`;
const down = (y1, y2, label) => `${line(340, y1, 340, y2 - 10, 3, BLUE)}<path d="M330 ${y2 - 14}L340 ${y2}L350 ${y2 - 14}Z" fill="${BLUE}"/>${text(362, (y1 + y2) / 2 + 4, label, 19, BLUE, SANS, "start")}`;
const architecture = `${text(28, 56, "How an agent gets checked", 34, NAVY, SERIF, "start")}
  ${box(90, "Agent registry", "who the agent is and who owns it")}${down(182, 242, "gives an identity")}
  ${box(242, "The AI agent", "asks to use a tool")}${down(334, 394, "request + short-lived pass")}
  ${box(394, "Policy check", "allow, refuse, or ask a person", true)}${down(486, 546, "only if allowed")}
  ${box(546, "Tools and data", "email, orders, payments")}
  <rect x="40" y="668" width="600" height="72" rx="12" fill="${NAVY}"/>${text(340, 712, "Audit log: each decision, who and for whom", 22, "#FFFFFF")}`;

/** Six learning stages, each with the number of specialist ads naming one of its topics. */
const stages = [
  ["Engineering foundations", "code, networking, APIs", 41],
  ["Sign-in and permissions", "OAuth, OpenID Connect, access rules", 37],
  ["Cloud and workload identity", "secrets, certificates, cloud IAM", 42],
  ["Agents and tools", "MCP, prompt injection, tool limits", 30],
  ["Prove and test", "audit logs, threat models, tests", 47],
  ["Enterprise agent security", "owners, lifecycle, off switch", 26]];
const roadmap = `${text(28, 56, "Six stages to agent security", 34, NAVY, SERIF, "start")}${text(28, 90, "Right: ads out of 67 that mention the stage", 19, BLUE, SANS, "start")}${line(66, 160, 66, 160 + 5 * 126, 3, BLUE, 'opacity=".35"')}
  ${stages.map(([t, d, c], i) => { const y = 160 + i * 126; return `<rect x="110" y="${y - 52}" width="542" height="104" rx="12" fill="#FFFFFF" stroke="${i === 5 ? TEAL : BLUE}" stroke-width="${i === 5 ? 5 : 2}"/>` + dot(66, y, 26) + text(66, y + 9, i + 1, 26, "#FFFFFF") + text(132, y - 8, t, 27, NAVY, SERIF, "start") + text(132, y + 28, d, 20, BLUE, SANS, "start") + text(628, y + 10, c, 30, NAVY, SANS, "end"); }).join("")}
  ${text(28, 876, "Stage 6 is mostly learned on the job.", 22, NAVY, SANS, "start")}`;

const events = [["2020", "OAuth token exchange standard"], ["Nov 2024", "MCP released"], ["Mar 2025", "MCP adds authorisation"], ["Apr 2025", "A2A launched"], ["May 2025", "Entra Agent ID preview"], ["Oct 2025", "OpenID paper on agent identity"], ["Nov 2025", "Auth0 for AI Agents ships"], ["Dec 2025", "OWASP agentic risk list"], ["Feb 2026", "NIST initiative; CyberArk bought"], ["Apr 2026", "Okta for AI Agents ships"], ["Jun 2026", "Cisco completes Astrix deal"], ["Jul 2026", "MCP authorisation revised"], ["Nov 2026", "IETF agent identity draft"], ["Dec 2026", "AWS agent identity preview"]];
const timeline = `${text(28, 56, "How we got here", 34, NAVY, SERIF, "start")}${line(196, 108, 196, 108 + (events.length - 1) * 62, 3, BLUE, 'opacity=".35"')}
  ${events.map(([d, e], i) => { const y = 108 + i * 62; return ring(196, y, 11) + `<text x="166" y="${y + 8}" text-anchor="end" ${SANS} font-weight="600" font-size="22" fill="${NAVY}">${d}</text>` + text(226, y + 8, e, 23, NAVY, SANS, "start"); }).join("")}
  ${text(28, 108 + events.length * 62, "Sources for each date are listed under the chart.", 18, BLUE, SANS, "start")}`;

const art = (s) => `<g transform="translate(${s.x} ${s.y}) scale(${s.k})">${line(150, 220, 1050, 220, 6, BLUE, 'opacity=".35"')}${[150, 450, 750, 1050].map((x, i) => ring(x, 220, 90) + dot(x, 220, 52 - i * 10, TEAL)).join("")}</g>`;
/** Header: the same four circles, labelled, so the artwork says something. */
const heroArt = (s, width) => art(s) + ["You", "Your agent", "Another agent", "Tool"].map((t, i) => text(s.x + (150 + i * 300) * s.k, s.y + 375 * s.k, t, 38 * s.k)).join("")
  + text(width / 2, s.y + 470 * s.k, "Permission should never grow along the way", 40 * s.k, BLUE);
const og = `${text(64, 75, `AshviTech <tspan fill="${BLUE}" font-weight="400">/ Insights</tspan>`, 23, NAVY, SANS, "start")}
  <path d="M64 103H1136M64 531H1136" stroke="${BLUE}" opacity=".18"/>
  ${text(64, 161, "RESEARCH / 002", 17, BLUE, SANS, "start")}
  ${text(64, 250, "Everyone is building AI agents.", 60, NAVY, SERIF, "start")}
  ${text(64, 305, "Who is securing them?", 40, NAVY, SERIF, "start")}
  ${art({ x: 64, y: 262, k: 0.82 })}
  ${text(64, 574, "Apoorv Agrawal · Founder, AshviTech", 19, BLUE, SANS, "start")}${text(1136, 574, "ashvi.tech/insights", 19, BLUE, SANS, "end")}`;

const jobs = [
  ["hero-16x9", "webp", 1600, 900, 1, heroArt({ x: 170, y: 170, k: 1.05 }, 1600)],
  ["hero-4x3-mobile", "webp", 1200, 900, 1, heroArt({ x: 60, y: 200, k: 0.9 }, 1200)],
  ["og-1200x630", "png", 1200, 630, 1, og],
  ["delegation-chain", "webp", 680, 670, 2, delegation],
  ["architecture", "webp", 680, 770, 2, architecture],
  ["roadmap", "webp", 680, 900, 2, roadmap],
  ["timeline", "webp", 680, 1010, 2, timeline],
  ["lifecycle", "webp", 680, 670, 2, lifecycle],
];
const size = {};
for (const n of ["categories", "experience", "skills"]) {
  const svg = fs.readFileSync(path.join(src, "charts", `${n}.svg`), "utf8");
  const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/);
  jobs.push([n, "webp", +w, +h, 2, svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "")]);
}

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [name, ext, w, h, dpr, body] of jobs) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Inter, sans-serif"><rect width="${w}" height="${h}" fill="${BG}"/>${body}</svg>`;
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await page.setContent(`<!doctype html>${FONTS}<style>html,body{margin:0;background:${BG}}svg{display:block}</style>${svg}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family));
    if (body.includes("<text") && !fonts.some((f) => /Inter/.test(f))) throw new Error(`Brand fonts did not load for ${name}`);
    const png = await page.screenshot({ type: "png" });
    if (ext === "png") fs.writeFileSync(path.join(out, `${name}.png`), png);
    else {
      const b64 = await page.evaluate(async (s) => {
        const img = new Image(); img.src = s; await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        c.getContext("2d").drawImage(img, 0, 0);
        return c.toDataURL("image/webp", 0.92).split(",")[1];
      }, `data:image/png;base64,${png.toString("base64")}`);
      fs.writeFileSync(path.join(out, `${name}.webp`), Buffer.from(b64, "base64"));
      fs.writeFileSync(path.join(src, "review", `${name}.png`), png);
    }
    size[name] = [w * dpr, h * dpr];
    await page.close();
  }
  const pdf = await browser.newPage();
  await pdf.goto(pathToFileURL(path.join(src, "guide.html")).href, { waitUntil: "networkidle" });
  const file = path.join(out, "agent-identity-career-roadmap-2027.pdf");
  await pdf.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true, tagged: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: `<div style="font-size:8px;width:100%;text-align:center;color:#4A5578">AshviTech Research · Career Roadmap 2027 · <span class="pageNumber"></span>/<span class="totalPages"></span></div>` });
  fs.copyFileSync(file, path.join(src, "agent-identity-career-roadmap-2027.pdf"));
  fs.copyFileSync(path.join(src, "directory.html"), path.join(out, "directory.html"));
} finally {
  await browser.close();
}
console.log(JSON.stringify(size));
