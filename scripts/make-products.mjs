// Draws the demo's product pictures: one SVG per garment and colour, in
// public/products/. Run it again after changing a colour or a garment.
import { mkdirSync, writeFileSync } from "node:fs";
import { COLOURS, PRODUCTS } from "../server/catalog.mjs";

const out = new URL("../public/products/", import.meta.url);
mkdirSync(out, { recursive: true });

const mix = (hex, to, t) => {
  const a = hex.match(/\w\w/g).map((h) => parseInt(h, 16));
  return `#${a.map((v) => Math.round(v + (to - v) * t).toString(16).padStart(2, "0")).join("")}`;
};

const SHORT = "M215 150 Q300 212 385 150 L472 184 L562 332 L482 378 L452 322 L452 702 Q300 722 148 702 L148 322 L118 378 L38 332 L128 184 Z";
const LONG = "M215 150 Q300 212 385 150 L470 182 Q520 215 532 330 L560 650 L492 662 L452 345 L452 700 Q300 718 148 700 L148 345 L108 662 L40 650 L68 330 Q80 215 130 182 Z";
const VEST = "M215 150 Q300 212 385 150 L452 176 Q428 260 458 350 L458 702 Q300 720 142 702 L142 350 Q172 260 148 176 Z";

function draw({ type, variant }, hex) {
  const pale = hex.toLowerCase() === "#ffffff";
  const line = pale ? "#c3cad6" : mix(hex, 0, 0.42);
  const dark = pale ? "#e4e8ee" : mix(hex, 0, 0.22);
  const lite = pale ? "#ffffff" : mix(hex, 255, 0.16);
  const body = type === "tee" || type === "polo" ? (variant === "long" ? LONG : SHORT) : variant === "vest" ? VEST : LONG;
  const s = `stroke="${line}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const seam = `fill="none" stroke="${line}" stroke-width="3.5" stroke-linecap="round" opacity=".75"`;
  const parts = [];

  if (type === "hoodie") parts.push(`<path d="M196 168 Q190 52 300 46 Q410 52 404 168 Q300 232 196 168 Z" fill="${dark}" ${s}/>`);
  if (type === "jacket") parts.push(`<path d="M206 158 L214 92 Q300 64 386 92 L394 158 Q300 214 206 158 Z" fill="${dark}" ${s}/>`);

  parts.push(`<path d="${body}" fill="${hex}" ${s}/>`, `<path d="${body}" fill="url(#v)"/>`);
  // The back of the neck.
  if (type !== "hoodie" && type !== "jacket") parts.push(`<path d="M215 150 Q300 128 385 150 Q300 212 215 150 Z" fill="${dark}" ${s}/>`);

  // Armholes.
  if (variant !== "vest") {
    const y = body === SHORT ? 322 : 345;
    parts.push(`<path d="M132 190 Q170 262 148 ${y}" ${seam}/>`, `<path d="M468 190 Q430 262 452 ${y}" ${seam}/>`);
  }

  if (type === "tee" || type === "sweat") parts.push(`<path d="M215 150 Q300 212 385 150" fill="none" stroke="${dark}" stroke-width="15" stroke-linecap="round"/>`, `<path d="M215 150 Q300 212 385 150" ${seam}/>`);
  if (type === "tee" && variant === "pocket") parts.push(`<path d="M352 290 h62 v58 l-31 16 l-31 -16 Z" fill="${lite}" stroke="${line}" stroke-width="3.5" stroke-linejoin="round"/>`);

  if (type === "polo") {
    const trim = variant === "tipped" ? (pale ? "#1b2a4a" : "#ffffff") : null;
    parts.push(
      `<rect x="283" y="176" width="34" height="140" rx="4" fill="${lite}" ${s}/>`,
      `<circle cx="300" cy="222" r="6" fill="${line}"/><circle cx="300" cy="270" r="6" fill="${line}"/>`,
      `<path d="M213 148 L300 196 L262 262 L178 176 Z" fill="${lite}" ${s}/>`,
      `<path d="M387 148 L300 196 L338 262 L422 176 Z" fill="${lite}" ${s}/>`,
    );
    if (trim) parts.push(`<path d="M184 180 L258 254" stroke="${trim}" stroke-width="6" stroke-linecap="round"/>`, `<path d="M416 180 L342 254" stroke="${trim}" stroke-width="6" stroke-linecap="round"/>`);
    if (variant !== "long") parts.push(`<path d="M52 340 L124 382" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>`, `<path d="M548 340 L476 382" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>`);
  }

  if (type === "sweat" || type === "hoodie") {
    parts.push(
      `<path d="M150 672 Q300 690 450 672 L452 702 Q300 720 148 702 Z" fill="${dark}" ${s}/>`,
      `<path d="M44 622 L112 634 L108 662 L40 650 Z" fill="${dark}" ${s}/>`,
      `<path d="M556 622 L488 634 L492 662 L560 650 Z" fill="${dark}" ${s}/>`,
    );
  }
  if (type === "hoodie") {
    parts.push(`<path d="M218 156 Q300 226 382 156 Q300 196 218 156 Z" fill="${mix(dark, 0, 0.25)}" ${s}/>`);
    if (variant === "zip") parts.push(`<path d="M300 204 L300 708" stroke="${line}" stroke-width="6"/>`, `<path d="M200 500 L270 500 L270 620 L182 620 Z" ${seam}/>`, `<path d="M400 500 L330 500 L330 620 L418 620 Z" ${seam}/>`);
    else parts.push(`<path d="M206 506 L394 506 L428 632 L172 632 Z" fill="${lite}" ${s}/>`);
    const cord = pale ? line : "#ffffff";
    parts.push(`<path d="M268 204 L262 300" stroke="${cord}" stroke-width="5" stroke-linecap="round"/>`, `<path d="M332 204 L338 300" stroke="${cord}" stroke-width="5" stroke-linecap="round"/>`);
  }
  if (type === "jacket") {
    parts.push(
      `<path d="M300 100 L300 712" stroke="${line}" stroke-width="7"/>`,
      `<path d="M300 100 L300 712" stroke="${pale ? "#9aa4b5" : mix(hex, 255, 0.45)}" stroke-width="2.5" stroke-dasharray="5 6"/>`,
      `<path d="M352 300 L420 292" stroke="${line}" stroke-width="6" stroke-linecap="round"/>`,
      `<path d="M178 560 L236 520" stroke="${line}" stroke-width="6" stroke-linecap="round"/>`,
      `<path d="M422 560 L364 520" stroke="${line}" stroke-width="6" stroke-linecap="round"/>`,
    );
    if (variant === "vest") for (const y of [400, 480, 620]) parts.push(`<path d="M144 ${y} Q300 ${y + 16} 456 ${y}" ${seam}/>`);
    else parts.push(`<path d="M44 622 L112 634" ${seam}/>`, `<path d="M556 622 L488 634" ${seam}/>`, `<path d="M150 660 Q300 678 450 660" ${seam}/>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800"><defs><linearGradient id="v" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs><rect width="600" height="800" fill="#f4f6fa"/><ellipse cx="300" cy="742" rx="170" ry="14" fill="#0b1220" opacity=".1"/>${parts.join("")}</svg>\n`;
}

let n = 0;
for (const p of PRODUCTS)
  for (const c of p.colours) {
    writeFileSync(new URL(`${p.code}-${c}.svg`, out), draw(p, COLOURS[c].hex));
    n++;
  }
console.log(`${n} product pictures written to public/products/`);
