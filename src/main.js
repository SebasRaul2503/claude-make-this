// augur · main
// the orchestration. wires editor → analyzer → augury → scroll → codex.

import { sha256Hex } from "./hash.js";
import { analyze } from "./analyzer.js";
import { divine, daily, resonance } from "./augury.js";
import { renderSigil } from "./sigil.js";
import * as codex from "./codex.js";
import { Field } from "./particles.js";
import * as audio from "./audio.js";
import { nextSample, SAMPLES } from "./samples.js";
import { SECRET_WORDS, RESONANCE_PHRASES } from "./lexicon.js";

// ─────────────────────────── dom ───────────────────────────
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const editor = $("#editor");
const gutter = $("#gutter");
const editorMeta = $("#editor-meta");
const scroll = $("#scroll");
const scrollMeta = $("#scroll-meta");
const augurBtn = $("#augur-btn");
const codexCountEl = $("#codex-count");
const dayCell = $("#day-cell");
const hintCell = $("#hint-cell");
const toastEl = $("#toast");
const field = new Field($("#field"));

const overlays = {
  codex: $("#overlay-codex"),
  help: $("#overlay-help"),
  priestess: $("#overlay-priestess"),
};

// ─────────────────────────── state ─────────────────────────
const state = {
  current: null, // last augury
  channelling: false,
  konami: [],
  flareUntil: 0,
};

// ─────────────────────────── boot ──────────────────────────
async function boot() {
  field.start();
  setupDateCell();
  await refreshCodexCount();
  bindUi();
  bindShortcuts();
  setupDailyHint();
  // load from permalink, or seed a sample
  if (!loadFromPermalink()) {
    const s = nextSample();
    editor.value = s.code;
  }
  syncEditor();
  fadeInBranding();
}

function setupDateCell() {
  const d = new Date();
  const iso = d.toISOString().slice(0, 10);
  dayCell.textContent = `${iso}`;
}

function fadeInBranding() {
  // small typewriter-ish whisper on first paint
  const sub = $(".brand-sub");
  if (!sub) return;
  const full = sub.textContent;
  sub.textContent = "";
  let i = 0;
  const id = setInterval(() => {
    sub.textContent = full.slice(0, ++i);
    if (i >= full.length) clearInterval(id);
  }, 30);
}

// ────────────────────── editor wiring ──────────────────────
function syncEditor() {
  const txt = editor.value;
  const lines = txt.split("\n");
  // gutter
  gutter.textContent = lines.map((_, i) => String(i + 1).padStart(3, " ")).join("\n");
  // meta
  editorMeta.textContent = `${lines.length} lines · ${txt.length} chars`;
}

editor.addEventListener("input", () => {
  syncEditor();
  // hot easter-egg sniff
  detectSecretWord(editor.value);
});

editor.addEventListener("scroll", () => {
  gutter.scrollTop = editor.scrollTop;
});

// ────────────────────── augur flow ─────────────────────────
const CHANNEL_STEPS = [
  "consulting the lattice",
  "weighing the offering",
  "translating the tongues",
  "naming the sigil",
  "listening for omens",
];

async function performAugury({ silent = false } = {}) {
  if (state.channelling) return;
  state.channelling = true;
  augurBtn.classList.add("is-channeling");
  audio.shimmer();
  renderChannelling();

  const code = editor.value || "";
  const metrics = analyze(code);
  const hex = await sha256Hex(code + "::" + (metrics.tongue || ""));
  const augury = divine(code, hex, metrics);

  // small dramatic delay so the channel reads (also lets users feel the rite)
  await dramaticDelay();

  state.current = augury;
  state.channelling = false;
  augurBtn.classList.remove("is-channeling");
  field.flareUp();
  audio.chime();
  await renderAugury(augury, code);
  if (!silent) flashHint(`augury · ${augury.name}`);
}

function dramaticDelay() {
  // total ~1.4-1.8s, but if prefers-reduced-motion is set we skip it
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  return new Promise((res) => setTimeout(res, 1450 + Math.random() * 350));
}

function renderChannelling() {
  scroll.innerHTML = `
    <div class="channeling" role="status" aria-live="polite">
      <div class="channeling-ring"></div>
      <div class="channeling-text">the augur listens…</div>
      <div class="channeling-step" id="channel-step"></div>
    </div>
  `;
  const stepEl = $("#channel-step");
  let i = 0;
  const id = setInterval(() => {
    if (!stepEl.isConnected || i >= CHANNEL_STEPS.length) { clearInterval(id); return; }
    stepEl.textContent = "› " + CHANNEL_STEPS[i++];
  }, 280);
}

// ────────────────────── render the scroll ──────────────────
async function renderAugury(a, code) {
  scrollMeta.textContent = `${a.glyph} · ${a.tongue}`;

  const past = await codex.all();
  let resoLine = "";
  if (past.length) {
    const matched = past
      .filter((p) => p.hex !== a.hex)
      .map((p) => ({ p, score: resonance(a, p) }))
      .sort((x, y) => y.score - x.score)[0];
    if (matched && matched.score > 0.92) {
      const phrase = RESONANCE_PHRASES[Math.floor(matched.score * 1000) % RESONANCE_PHRASES.length]
        .replace("{{a}}", `<em>${a.name}</em>`)
        .replace("{{b}}", `<em>${matched.p.name}</em>`);
      resoLine = `<div class="codex-card-resonance" style="text-align:left;margin-bottom:8px">↔ resonance · ${(matched.score * 100).toFixed(0)}% · ${phrase}</div>`;
    }
  }

  const sigilSvg = renderSigil(a.hex, { color: a.color });
  const stanzas = a.stanzas
    .map((s, i) => `<p class="prophecy-stanza"><span class="reveal" style="--d:${i * 380}">${s}</span></p>`)
    .join("");

  const omens = a.omens.length
    ? `<div class="omens">${a.omens.map((o) => `
        <div class="omen ${o.kind === "benign" ? "benign" : ""}">
          <div class="omen-mark">${o.kind === "benign" ? "✦" : "⚠"}</div>
          <div class="omen-text">${o.text}</div>
        </div>`).join("")}
      </div>`
    : "";

  const vitals = a.vitals
    .map((v) => `
      <div class="vital">
        <div class="vital-name">${v.name}</div>
        <div class="vital-value">${v.raw}</div>
        <div class="vital-bar"><div class="vital-bar-fill" style="--vital-pct:${(v.value * 100).toFixed(1)}%"></div></div>
        <div class="vital-gloss">${v.gloss}</div>
      </div>
    `).join("");

  scroll.innerHTML = `
    <div class="augury" data-hex="${a.hex}">
      <div class="augury-sigil-cell">
        <div class="sigil-frame" style="color:${a.color}">${sigilSvg}</div>
        <div class="sigil-name">${a.name}</div>
        <div class="sigil-aspect">${a.aspectLabel}</div>
        <div class="sigil-id">${a.glyph}</div>
      </div>
      <div class="augury-text-cell">
        ${resoLine}
        <div class="prophecy">${stanzas}</div>
        <p class="attribution">${a.aspect} · ${a.tongue}</p>
        ${omens}
        <div class="vitals">${vitals}</div>
        <div class="verdict">${a.verdict}</div>
      </div>
    </div>
  `;

  // enable action buttons
  $$(".pane-scroll .tool-btn[data-action='save'],.pane-scroll .tool-btn[data-action='share'],.pane-scroll .tool-btn[data-action='png']")
    .forEach((b) => (b.disabled = false));

  if (state.flareUntil > Date.now()) {
    $(".sigil-frame")?.classList.add("flare");
  }
}

// ────────────────────── codex ui ───────────────────────────
async function openCodex() {
  overlays.codex.hidden = false;
  await renderCodexGrid();
  $("#codex-search")?.focus();
}

async function renderCodexGrid(filter = "") {
  const grid = $("#codex-grid");
  const records = await codex.all();
  const filtered = filter
    ? records.filter((r) => {
        const s = `${r.name} ${r.aspectLabel} ${r.tongue} ${r.snippet}`.toLowerCase();
        return s.includes(filter.toLowerCase());
      })
    : records;

  $("#codex-stats").textContent = `${records.length} inscriptions · ${filtered.length} shown`;

  if (!filtered.length) {
    grid.innerHTML = `<div class="codex-empty">${records.length ? "no inscriptions match." : "no inscriptions yet. the codex hungers."}</div>`;
    return;
  }
  grid.innerHTML = filtered.map((r) => `
    <div class="codex-card" data-hex="${r.hex}">
      <div class="codex-card-actions">
        <button class="codex-card-action" data-act="open" title="re-read">▸</button>
        <button class="codex-card-action danger" data-act="del" title="forget">✕</button>
      </div>
      <div class="codex-card-sigil" style="color:${r.color}">${renderSigil(r.hex, { color: r.color })}</div>
      <div class="codex-card-name">${r.name}</div>
      <div class="codex-card-meta">
        <span>${r.aspectLabel.replace(/^of /, "")}</span>
        <span class="codex-card-id">${r.glyph}</span>
      </div>
    </div>
  `).join("");

  grid.addEventListener("click", onCodexClick, { once: true });
}

async function onCodexClick(e) {
  const card = e.target.closest(".codex-card");
  if (!card) return renderCodexGrid($("#codex-search")?.value || "");
  const hex = card.dataset.hex;
  const act = e.target.closest("[data-act]")?.dataset.act;
  if (act === "del") {
    await codex.remove(hex);
    await refreshCodexCount();
    await renderCodexGrid($("#codex-search")?.value || "");
    flashHint("the inscription has been forgotten.");
    return;
  }
  // default: open
  const rec = await codex.get(hex);
  if (!rec) return;
  // rebuild a "full" augury shape — we kept enough fields to render
  const augury = {
    hex: rec.hex,
    name: rec.name,
    glyph: rec.glyph,
    color: rec.color,
    aspect: rec.aspect,
    aspectLabel: rec.aspectLabel,
    stanzas: rec.stanzas,
    omens: rec.omens,
    verdict: rec.verdict,
    vitals: rec.vitals,
    metrics: { aspects: rec.metrics?.aspects || {}, dominant: rec.metrics?.dominant || {} },
    tongue: rec.tongue,
    createdAt: rec.createdAt,
  };
  state.current = augury;
  overlays.codex.hidden = true;
  // restore the snippet so re-augur works
  if (rec.snippet) {
    editor.value = rec.snippet + (rec.snippet.length === 320 ? "\n// (truncated — only first 320 chars were stored in the codex)" : "");
    syncEditor();
  }
  await renderAugury(augury, rec.snippet || "");
  flashHint(`re-read · ${rec.name}`);
}

async function refreshCodexCount() {
  const n = await codex.count();
  codexCountEl.textContent = `codex · ${n}`;
}

// ────────────────────── overlays ───────────────────────────
function openOverlay(which) {
  if (overlays[which]) overlays[which].hidden = false;
}

function closeAllOverlays() {
  Object.values(overlays).forEach((o) => (o.hidden = true));
}

// ────────────────────── daily ──────────────────────────────
async function showDaily() {
  const n = await codex.count();
  const d = daily(new Date().toISOString().slice(0, 10), n);
  scroll.innerHTML = `
    <div class="augury" style="grid-template-columns:1fr">
      <div class="augury-text-cell">
        <p class="attribution">${d.dateIso}</p>
        <p class="prophecy"><span class="reveal">${d.opener}</span></p>
        <p class="prophecy"><span class="reveal" style="--d:600">${d.line}</span></p>
        <div class="verdict">the augur returns to the offering.</div>
      </div>
    </div>
  `;
  scrollMeta.textContent = "daily augury";
  flashHint("daily augury revealed.");
}

// ────────────────────── permalink ──────────────────────────
function loadFromPermalink() {
  const h = location.hash;
  if (!h.startsWith("#o=")) return false;
  try {
    const raw = h.slice(3);
    const text = decodeURIComponent(escape(atob(raw)));
    editor.value = text;
    syncEditor();
    setTimeout(() => performAugury({ silent: true }), 80);
    return true;
  } catch {
    return false;
  }
}

function makePermalink() {
  const text = editor.value || "";
  try {
    const b64 = btoa(unescape(encodeURIComponent(text)));
    const url = new URL(location.href);
    url.hash = "o=" + b64;
    return url.toString();
  } catch {
    return location.href;
  }
}

async function copyShareLink() {
  const url = makePermalink();
  if (url.length > 8000) {
    flashHint("the offering is too vast for a link.");
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    flashHint("permalink copied — paste anywhere.");
  } catch {
    flashHint("clipboard refused. you have the URL bar.");
    history.replaceState(null, "", "#" + url.split("#")[1]);
  }
}

// ────────────────────── PNG export ─────────────────────────
async function exportPng() {
  const a = state.current;
  if (!a) return;
  const svg = renderSigil(a.hex, { color: a.color });
  const W = 1200, H = 1600;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // background
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#0a0e1a");
  grad.addColorStop(1, "#07090f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // load sigil as image
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  // draw sigil
  const S = 720;
  ctx.drawImage(img, (W - S) / 2, 220, S, S);
  URL.revokeObjectURL(url);

  // text
  ctx.textAlign = "center";
  ctx.fillStyle = "#ead4a8";
  ctx.font = "italic 56px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText(a.name, W / 2, 1080);

  ctx.fillStyle = "#d4af37";
  ctx.font = "16px 'JetBrains Mono', monospace";
  ctx.fillText(a.aspectLabel.toUpperCase(), W / 2, 1130);
  ctx.fillStyle = "#8a93a8";
  ctx.fillText(a.glyph, W / 2, 1160);

  // first stanza
  ctx.fillStyle = "#f5e6d3";
  ctx.font = "italic 30px 'Cormorant Garamond', Georgia, serif";
  wrapText(ctx, stripTags(a.stanzas[0]), W / 2, 1280, 940, 42);

  ctx.fillStyle = "#555c70";
  ctx.font = "14px 'JetBrains Mono', monospace";
  ctx.fillText("AUGUR · " + new Date(a.createdAt).toISOString().slice(0, 10), W / 2, H - 60);

  const link = document.createElement("a");
  link.download = `augur-${a.glyph.replace(/[^\w]/g, "")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  flashHint("sigil exported.");
}

function stripTags(s) { return s.replace(/<[^>]*>/g, ""); }
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  for (let n = 0; n < words.length; n++) {
    const test = line + words[n] + " ";
    if (ctx.measureText(test).width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + " ";
      y += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, y);
}

// ────────────────────── ui bindings ────────────────────────
function bindUi() {
  augurBtn.addEventListener("click", () => performAugury());

  $$(".hud-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      if (action === "codex") openCodex();
      else if (action === "help") openOverlay("help");
      else if (action === "daily") showDaily();
      else if (action === "audio") toggleAudio(btn);
    });
  });

  $$(".pane-tools .tool-btn, .pane-footer-right .tool-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.action;
      if (action === "clear") { editor.value = ""; syncEditor(); editor.focus(); }
      else if (action === "sample") { const s = nextSample(); editor.value = s.code; syncEditor(); flashHint(`sample · ${s.name}`); editor.focus(); }
      else if (action === "save") saveCurrent();
      else if (action === "share") copyShareLink();
      else if (action === "png") exportPng();
    });
  });

  $$("[data-dismiss]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest(".overlay-panel")) {
        // ignore inner clicks; only scrim/close cancel
        if (!el.matches(".overlay-scrim,.overlay-close,[data-dismiss]:not(.overlay-panel)")) return;
      }
      closeAllOverlays();
    });
  });

  // codex actions
  $("#codex-search").addEventListener("input", (e) => renderCodexGrid(e.target.value));
  $$("[data-action='export-codex']").forEach((b) => b.addEventListener("click", exportCodexJson));
  $$("[data-action='purge']").forEach((b) => b.addEventListener("click", purgeCodex));
}

async function toggleAudio(btn) {
  const on = await audio.toggle();
  btn.setAttribute("aria-pressed", String(on));
  flashHint(on ? "ambient ∙ on" : "ambient ∙ off");
}

async function saveCurrent() {
  if (!state.current) return;
  await codex.inscribe(state.current, editor.value || "");
  await refreshCodexCount();
  flashHint("inscribed.");
}

async function exportCodexJson() {
  const blob = new Blob([JSON.stringify(await codex.exportAll(), null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = `augur-codex-${new Date().toISOString().slice(0, 10)}.json`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
  flashHint("codex exported.");
}

async function purgeCodex() {
  const ok = confirm("purge the entire codex? inscriptions cannot be recovered.");
  if (!ok) return;
  await codex.purge();
  await refreshCodexCount();
  await renderCodexGrid();
  flashHint("the codex has been emptied.");
}

// ────────────────────── shortcuts ──────────────────────────
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

function bindShortcuts() {
  window.addEventListener("keydown", (e) => {
    const meta = e.metaKey || e.ctrlKey;
    const k = e.key;
    // augur
    if (meta && k === "Enter") { e.preventDefault(); performAugury(); return; }
    if (meta && k.toLowerCase() === "k") { e.preventDefault(); openCodex(); return; }
    if (meta && k.toLowerCase() === "s") {
      e.preventDefault();
      saveCurrent();
      return;
    }
    if (meta && k === "/") { e.preventDefault(); const s = nextSample(); editor.value = s.code; syncEditor(); flashHint(`sample · ${s.name}`); return; }
    // single-key (only when not typing in inputs)
    const inEditor = document.activeElement === editor || document.activeElement?.tagName === "INPUT";
    if (k === "Escape") { closeAllOverlays(); return; }
    if (!inEditor) {
      if (k === "?") { e.preventDefault(); openOverlay("help"); return; }
      if (k === "m" || k === "M") { const btn = $$(".hud-btn").find((b) => b.dataset.action === "audio"); if (btn) toggleAudio(btn); return; }
    }
    // konami
    state.konami.push(k);
    if (state.konami.length > KONAMI.length) state.konami.shift();
    if (state.konami.join(",") === KONAMI.join(",")) {
      state.konami = [];
      toggleConstellation();
    }
  });
}

// ────────────────────── easter eggs ────────────────────────
function detectSecretWord(text) {
  const lower = text.toLowerCase();
  for (const word of Object.keys(SECRET_WORDS)) {
    if (lower.includes(word) && !document.body.dataset[word]) {
      document.body.dataset[word] = "1";
      const mode = SECRET_WORDS[word];
      if (mode === "constellation-mode") toggleConstellation(true);
      else if (mode === "delphi-mode") toggleDelphi(true);
      else if (mode === "flare") { state.flareUntil = Date.now() + 60_000; flashHint("· the four-letter sigil hums ·"); }
    }
  }
  if (lower.trim() === "pythia") openOverlay("priestess");
}

function toggleConstellation(force) {
  const on = force ?? !document.body.classList.contains("constellation-mode");
  document.body.classList.toggle("constellation-mode", on);
  field.setConstellation(on);
  flashHint(on ? "· constellation mode ·" : "constellation mode dimmed");
}

function toggleDelphi(force) {
  const on = force ?? !document.body.classList.contains("delphi-mode");
  document.body.classList.toggle("delphi-mode", on);
  flashHint(on ? "the gates of delphi swing wide." : "delphi recedes.");
}

// pythia overlay — set a deterministic line
function setupDailyHint() {
  const lines = [
    "press ⌘⏎ to receive the augur. or ? for the rite.",
    "type a word the augur would not expect. you will know it when you see it.",
    "the sigil is yours. the codex is yours. nothing leaves this machine.",
    "an empty offering is still an offering.",
  ];
  const i = new Date().getDate() % lines.length;
  hintCell.innerHTML = lines[i].replace(/\?/g, "<kbd>?</kbd>").replace(/⌘⏎/g, "<kbd>⌘</kbd><kbd>⏎</kbd>");

  // priestess deterministic line
  const pLines = [
    "she has known your name longer than you have.",
    "the answer was your question, rephrased patiently.",
    "the augur does not predict; she remembers forward.",
    "you have been heard. you are not yet finished.",
  ];
  $("#priestess-line").textContent = pLines[i];
}

// ────────────────────── toast ──────────────────────────────
let toastTimer = 0;
function flashHint(text) {
  toastEl.textContent = text;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
}

// ────────────────────── go ─────────────────────────────────
boot().catch((err) => {
  console.error("[augur] boot failed:", err);
  scroll.innerHTML = `<div class="scroll-empty"><p class="empty-line">the augur is mute.</p><p class="empty-hint">${err.message}</p></div>`;
});
