// augur · augury
// transmutes honest metrics into the augur's register.
// every output is deterministic from { code-hash + metrics }.

import { PRNG } from "./prng.js";
import { streams, nameFromHex, glyphId } from "./hash.js";
import {
  NOUNS, ADJ, VERBS, ABSTRACT, DIRECTIONS,
  VITALS, REGISTERS, VERDICTS, OMENS,
  ASPECT_NAMES, ASPECT_COLOR, ORDINALS, DAILY_LINES, DAILY_OPENERS,
} from "./lexicon.js";

// fill a template — token grammar: {{key}}, {{the noun}}, {{idiom.x}}, {{x}}
function fill(template, ctx, rng) {
  return template.replace(/{{\s*([a-zA-Z_.][\w. ]*)\s*}}/g, (_, key) => {
    const k = key.trim();

    if (k === "the noun") return rng.pick(NOUNS); // already includes "the"
    if (k === "noun") return rng.pick(NOUNS).replace(/^the\s+/, "");
    if (k === "the adj") {
      const a = rng.pick(ADJ);
      return /^[aeiouAEIOU]/.test(a) ? `the ${a}` : `the ${a}`;
    }
    if (k === "adj") return rng.pick(ADJ);
    if (k === "verb") return rng.pick(VERBS);
    if (k === "abstract") return rng.pick(ABSTRACT);
    if (k === "direction") return rng.pick(DIRECTIONS);
    if (k === "nth") {
      const i = Math.max(0, Math.min(ORDINALS.length - 1, (ctx.metrics?.depth || 1) - 1));
      return ORDINALS[i];
    }
    // contextual lookups
    if (k.startsWith("idiom.")) {
      const sub = k.slice(6);
      return String(ctx.metrics?.idiom?.[sub] ?? 0);
    }
    if (k in (ctx.metrics || {})) return String(ctx.metrics[k]);
    return k;
  });
}

function capitalize(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

// build 1-3 stanzas, mixing dominant register + secondary if it's strong
function buildProphecy(metrics, rng) {
  if (metrics.empty) {
    const stanzas = REGISTERS.stillness.slice(0, 2)
      .map((t) => capitalize(fill(t, { metrics }, rng)));
    return stanzas;
  }

  const aspects = Object.entries(metrics.aspects)
    .filter(([k]) => k !== "stillness")
    .sort((a, b) => b[1] - a[1]);

  const primary = aspects[0][0];
  const secondary = aspects[1]?.[0];
  const tertiary = aspects[2]?.[0];

  // always speak from the primary
  const out = [];
  const primaryBank = REGISTERS[primary] || REGISTERS.weight;
  out.push(capitalize(fill(rng.pick(primaryBank), { metrics }, rng)));

  // include secondary if its strength is meaningful
  if (secondary && aspects[1][1] > 0.35 && REGISTERS[secondary]) {
    out.push(capitalize(fill(rng.pick(REGISTERS[secondary]), { metrics }, rng)));
  }

  // sometimes a third faint stanza
  if (tertiary && aspects[2][1] > 0.45 && rng.chance(0.6) && REGISTERS[tertiary]) {
    out.push(capitalize(fill(rng.pick(REGISTERS[tertiary]), { metrics }, rng)));
  }

  return out;
}

// detect omens
function gatherOmens(metrics, rng) {
  const hits = OMENS.filter((o) => o.test(metrics));
  // limit to keep the scroll legible
  const max = 4;
  const chosen = hits.length > max ? rng.pickN(hits, max) : hits;
  return chosen.map((o) => ({
    kind: o.kind,
    text: fill(o.text, { metrics }, rng).replace(/\{longLines\}/g, String(metrics.longLines)),
  }));
}

// pick a verdict bucket — heuristic on combined signals
function verdictBucket(metrics) {
  if (metrics.empty) return "void";
  const a = metrics.aspects;
  const ominous =
    a.shadow * 1.4 + a.depth * 0.8 + a.tension * 0.6 +
    (a.longLines * 0.4) - (a.marginalia * 0.8) - (a.defense * 0.5);
  if (ominous > 1.3) return "ominous";
  if (ominous > 0.5) return "cautious";
  return "bright";
}

function buildVerdict(metrics, rng) {
  const bucket = verdictBucket(metrics);
  return rng.pick(VERDICTS[bucket]);
}

// "vital signs" — the metrics card grid, with poetic names
function buildVitals(metrics) {
  // we surface a curated subset, in a deliberate order
  const order = [
    "weight", "tension", "depth", "bloom",
    "marginalia", "lexicalDiversity", "defense", "void",
    "entropy", "operators", "fork", "echo",
  ];
  return order
    .filter((k) => k in metrics.aspects)
    .map((k) => {
      const v = metrics.aspects[k];
      const meta = VITALS[k];
      return {
        key: k,
        name: meta.name,
        gloss: meta.gloss,
        value: v,
        // raw friendly value for the right-side number
        raw: rawValueFor(k, metrics),
      };
    });
}

function rawValueFor(k, m) {
  switch (k) {
    case "weight": return `${m.length} chars · ${m.lineCount}ℓ`;
    case "tension": return `${m.branches} ⤴`;
    case "depth": return `${m.depth}⌄`;
    case "bloom": return `${m.functions} ✦`;
    case "marginalia": return `${(m.commentRatio * 100).toFixed(1)}%`;
    case "lexicalDiversity": return `${(m.lexicalDiversity * 100).toFixed(0)}%`;
    case "defense": return `${m.idiom.trycatch} ⛨`;
    case "void": return `${m.idiom.null_check} ◦`;
    case "entropy": return `${m.entropy.toFixed(2)}b`;
    case "operators": return `${(m.operatorDensity * 100).toFixed(1)}%`;
    case "fork": return `${m.idiom.ternary} ?`;
    case "echo": return `${m.idiom.recursion_hint} ↺`;
    default: return "—";
  }
}

/**
 * Produce a full augury from code + its sha256 hex.
 */
export function divine(code, hex, metrics) {
  const [sStanza, sOmens, sVerdict, sName] = streams(hex, 4);
  const rngS = new PRNG(sStanza);
  const rngO = new PRNG(sOmens);
  const rngV = new PRNG(sVerdict);
  const rngN = new PRNG(sName);

  const stanzas = buildProphecy(metrics, rngS);
  const omens = gatherOmens(metrics, rngO);
  const verdict = buildVerdict(metrics, rngV);
  const vitals = buildVitals(metrics);

  const dom = metrics.dominant.name;
  const aspectLabel = ASPECT_NAMES[dom] || ASPECT_NAMES.weight;
  const color = ASPECT_COLOR[dom] || ASPECT_COLOR.weight;
  // sigil name with a small twist seeded by the name rng
  const baseName = nameFromHex(hex, 3);
  // give the sigil a "house" surname — the *final* capitalized noun of the aspect
  // label, which is usually the distinctive one ("Descent" not "Long")
  const caps = aspectLabel.match(/[A-Z][a-z]+/g) || ["House"];
  const houseSyll = caps[caps.length - 1];
  const name = `${baseName} ${houseSyll}`;
  const glyph = glyphId(hex);

  // honest attribution: a date + a register name
  const attribution = `the augur · ${aspectLabel}`;

  return {
    hex,
    name,
    glyph,
    color,
    aspect: dom,
    aspectLabel,
    stanzas,
    omens,
    verdict,
    vitals,
    metrics,
    createdAt: Date.now(),
    tongue: metrics.tongue,
  };
}

// daily augury — deterministic per ISO date
export function daily(dateIso, codexCount = 0) {
  const seedStr = `daily::${dateIso}::${codexCount}`;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const rng = new PRNG(seed);
  const opener = rng.pick(DAILY_OPENERS);
  const line = rng.pick(DAILY_LINES);
  return { opener, line, dateIso };
}

// compute resonance score between two augurings (0..1)
// (similarity of aspect vectors via cosine)
export function resonance(a, b) {
  const ka = a.metrics.aspects;
  const kb = b.metrics.aspects;
  const keys = Object.keys(ka);
  let dot = 0, na = 0, nb = 0;
  for (const k of keys) {
    const va = ka[k] ?? 0;
    const vb = kb[k] ?? 0;
    dot += va * vb;
    na += va * va;
    nb += vb * vb;
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
