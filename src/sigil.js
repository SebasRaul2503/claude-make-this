// augur · sigil
// procedural svg sigil — deterministic from the offering's hash.
// each augury wears its own.

import { PRNG } from "./prng.js";
import { streams } from "./hash.js";

const SIZE = 200;
const CENTER = SIZE / 2;

// small svg primitives the sigil composes from
function ring(cx, cy, r, opts = {}) {
  const dash = opts.dash ? `stroke-dasharray="${opts.dash}"` : "";
  const w = opts.w ?? 0.8;
  const op = opts.opacity ?? 1;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${op}" ${dash}/>`;
}

function polygon(cx, cy, r, n, rot = 0, opts = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (Math.PI * 2 * i) / n - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`);
  }
  const w = opts.w ?? 0.7;
  const op = opts.opacity ?? 0.9;
  return `<polygon points="${pts.join(" ")}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${op}"/>`;
}

function spokes(cx, cy, r0, r1, n, rot = 0, opts = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (Math.PI * 2 * i) / n;
    const x0 = cx + Math.cos(a) * r0;
    const y0 = cy + Math.sin(a) * r0;
    const x1 = cx + Math.cos(a) * r1;
    const y1 = cy + Math.sin(a) * r1;
    out.push(`<line x1="${x0.toFixed(2)}" y1="${y0.toFixed(2)}" x2="${x1.toFixed(2)}" y2="${y1.toFixed(2)}" stroke="currentColor" stroke-width="${opts.w ?? 0.5}" opacity="${opts.opacity ?? 0.7}"/>`);
  }
  return out.join("");
}

function dot(cx, cy, r, opacity = 1) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" opacity="${opacity}"/>`;
}

// little rune marks orbiting a ring
const RUNES = [
  (cx, cy) => `<path d="M ${cx - 2} ${cy} L ${cx + 2} ${cy} M ${cx} ${cy - 2} L ${cx} ${cy + 2}" stroke="currentColor" stroke-width="0.7"/>`,
  (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="1.4" fill="currentColor"/>`,
  (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="1.6" fill="none" stroke="currentColor" stroke-width="0.6"/>`,
  (cx, cy) => `<path d="M ${cx - 1.6} ${cy + 1.4} L ${cx} ${cy - 1.6} L ${cx + 1.6} ${cy + 1.4} Z" fill="none" stroke="currentColor" stroke-width="0.6"/>`,
  (cx, cy) => `<path d="M ${cx - 1.6} ${cy - 1.6} L ${cx + 1.6} ${cy + 1.6} M ${cx + 1.6} ${cy - 1.6} L ${cx - 1.6} ${cy + 1.6}" stroke="currentColor" stroke-width="0.6"/>`,
  (cx, cy) => `<path d="M ${cx - 1.6} ${cy} A 1.6 1.6 0 0 1 ${cx + 1.6} ${cy}" fill="none" stroke="currentColor" stroke-width="0.7"/>`,
  (cx, cy) => `<rect x="${cx - 1.4}" y="${cy - 1.4}" width="2.8" height="2.8" fill="none" stroke="currentColor" stroke-width="0.6"/>`,
  (cx, cy) => `<path d="M ${cx} ${cy - 2} L ${cx + 1.6} ${cy + 1.2} L ${cx - 1.6} ${cy + 1.2} Z" fill="currentColor"/>`,
];

function runesOnRing(cx, cy, r, count, rotOffset, rng) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = rotOffset + (Math.PI * 2 * i) / count;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    const runeFn = rng.pick(RUNES);
    out.push(runeFn(px, py));
  }
  return out.join("");
}

// central glyphs — a small zoo
function centerGlyph(rng) {
  const choice = rng.int(0, 6);
  const cx = CENTER, cy = CENTER;
  switch (choice) {
    case 0: // crossed circle
      return [
        ring(cx, cy, 14, { w: 0.8 }),
        `<line x1="${cx - 18}" y1="${cy}" x2="${cx + 18}" y2="${cy}" stroke="currentColor" stroke-width="0.7"/>`,
        `<line x1="${cx}" y1="${cy - 18}" x2="${cx}" y2="${cy + 18}" stroke="currentColor" stroke-width="0.7"/>`,
        dot(cx, cy, 1.4),
      ].join("");
    case 1: // triangle in circle
      return [
        ring(cx, cy, 18, { w: 0.8 }),
        polygon(cx, cy, 14, 3, rng.float(0, Math.PI), { w: 0.9 }),
        dot(cx, cy, 1.2),
      ].join("");
    case 2: // vesica
      return [
        `<circle cx="${cx - 8}" cy="${cy}" r="14" fill="none" stroke="currentColor" stroke-width="0.7"/>`,
        `<circle cx="${cx + 8}" cy="${cy}" r="14" fill="none" stroke="currentColor" stroke-width="0.7"/>`,
        dot(cx, cy, 1.4),
      ].join("");
    case 3: // asterisk
      return [
        spokes(cx, cy, 0, 18, 6, rng.float(0, Math.PI), { w: 0.7 }),
        ring(cx, cy, 4, { w: 0.5, opacity: 0.6 }),
      ].join("");
    case 4: // square + diamond
      return [
        polygon(cx, cy, 14, 4, 0, { w: 0.7 }),
        polygon(cx, cy, 14, 4, Math.PI / 4, { w: 0.7, opacity: 0.7 }),
        dot(cx, cy, 1.4),
      ].join("");
    case 5: // pentagram
      return (() => {
        const r = 18;
        const pts = [];
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (Math.PI * 2 * i) / 5;
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        const order = [0, 2, 4, 1, 3, 0];
        const d = order.map((i, idx) => `${idx === 0 ? "M" : "L"} ${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)}`).join(" ");
        return `<path d="${d}" fill="none" stroke="currentColor" stroke-width="0.7"/>`;
      })();
    default: // hex with eye
      return [
        polygon(cx, cy, 16, 6, 0, { w: 0.7 }),
        ring(cx, cy, 6, { w: 0.6 }),
        dot(cx, cy, 2.2),
      ].join("");
  }
}

/**
 * @param {string} hex sha256 hex of offering
 * @param {object} opts { color, size }
 * @returns svg markup string (uses `currentColor` for stroke/fill — set via css)
 */
export function renderSigil(hex, opts = {}) {
  const [s1, s2, s3, s4] = streams(hex, 4);
  const rng = new PRNG(s1 ^ s2);
  const rng2 = new PRNG(s3);
  const rng3 = new PRNG(s4);

  const parts = [];

  // outermost dashed ring
  const outerR = 92;
  parts.push(ring(CENTER, CENTER, outerR, {
    w: 0.6,
    opacity: 0.6,
    dash: `${rng.int(2, 4)} ${rng.int(4, 8)}`,
  }));

  // a second outer ring slightly inside (sometimes broken into arcs)
  parts.push(ring(CENTER, CENTER, outerR - 6, { w: 0.5, opacity: 0.4 }));

  // 4 cardinal ticks
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i;
    const x1 = CENTER + Math.cos(a) * (outerR - 8);
    const y1 = CENTER + Math.sin(a) * (outerR - 8);
    const x2 = CENTER + Math.cos(a) * (outerR + 2);
    const y2 = CENTER + Math.sin(a) * (outerR + 2);
    parts.push(`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="currentColor" stroke-width="0.6" opacity="0.7"/>`);
  }

  // mid ring with runes
  const midR = 72;
  parts.push(ring(CENTER, CENTER, midR, { w: 0.7, opacity: 0.85 }));
  const runeCount = rng.int(6, 12);
  parts.push(runesOnRing(CENTER, CENTER, midR, runeCount, rng.float(0, Math.PI * 2), rng2));

  // inner ring + inscribed polygon
  const innerR = 50;
  parts.push(ring(CENTER, CENTER, innerR, { w: 0.6, opacity: 0.8 }));

  const nSides = rng.int(3, 9);
  parts.push(polygon(CENTER, CENTER, innerR, nSides, rng.float(0, Math.PI), { w: 0.6, opacity: 0.75 }));

  // sometimes a second polygon rotated for star pattern
  if (rng.chance(0.55)) {
    parts.push(polygon(CENTER, CENTER, innerR, nSides, rng.float(0, Math.PI) + Math.PI / nSides, { w: 0.5, opacity: 0.5 }));
  }

  // sometimes spokes from center out to mid ring
  if (rng.chance(0.6)) {
    const spokeCount = rng.int(3, 8);
    parts.push(spokes(CENTER, CENTER, 22, midR - 4, spokeCount, rng.float(0, Math.PI), { w: 0.4, opacity: 0.5 }));
  }

  // central glyph
  parts.push(centerGlyph(rng3));

  // ambient constellation dots inside the inner ring
  const dotCount = rng.int(2, 6);
  for (let i = 0; i < dotCount; i++) {
    const a = rng.float(0, Math.PI * 2);
    const r = rng.float(28, 46);
    const x = CENTER + Math.cos(a) * r;
    const y = CENTER + Math.sin(a) * r;
    parts.push(dot(x, y, rng.float(0.5, 1.2), rng.float(0.4, 0.9)));
  }

  // tiny corner motes far outside (frame-only)
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i + Math.PI / 4;
    const r = outerR + 4;
    const x = CENTER + Math.cos(a) * r;
    const y = CENTER + Math.sin(a) * r;
    parts.push(dot(x, y, 0.8, 0.6));
  }

  const color = opts.color || "currentColor";
  return `<svg viewBox="0 0 ${SIZE} ${SIZE}" xmlns="http://www.w3.org/2000/svg" style="color:${color}; overflow:visible">
${parts.join("\n")}
</svg>`;
}
