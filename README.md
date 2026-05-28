<h1 align="center">AUGUR</h1>
<p align="center"><em>a code divination console</em></p>

<p align="center">
  <code>paste a fragment of code · receive an augury</code>
</p>

<p align="center">
  <em>no build step · no dependencies · no network · the codex never leaves your machine</em>
</p>

---

## what

**AUGUR** is a small, cinematic web app that performs *augury* on code.

You paste a fragment — any language, any length. AUGUR reads it the way a haruspex reads entrails: looking at structure rather than syntax. Cyclomatic tension. Depth of well. Lexical wilderness. Marginalia. The shape of the void.

From those honest measurements, the augur weaves a **prophecy** — three or four sentences in a register somewhere between Borges and a tired senior engineer at the end of a sprint. She procedurally engraves a **sigil** that belongs to that code and no other code; the same fragment, in any age, will produce the same sigil. She notes any **omens** that surface. And she leaves a **verdict** — *ship it*, or *return tomorrow*.

You can **inscribe** the readings you like into a personal **codex** that lives in your browser's IndexedDB, never on a server.

It is a joke. It is also, accidentally, the most attentive code-review tool I've ever shipped at 3 AM.

## why

Because static analysis is dry and the augur is funny, and because sometimes you don't need a linter, you need someone in a velvet robe to tell you, *the work is honest. the work is also tired. so are you.* And then you sleep on it and the next morning you can see the bug.

## run

```bash
git clone <this-repo> augur
cd augur
python3 -m http.server 8080
open http://localhost:8080
```

Or any static server you like — `npx serve`, `caddy file-server`, `darkhttpd`, whatever. The whole app is plain HTML, ES modules, and a single SVG favicon. No `npm install`. No build step. No transpiler. The browser is enough.

## the rite

| key | action |
|---|---|
| <kbd>⌘</kbd> <kbd>⏎</kbd> | augur the offering |
| <kbd>⌘</kbd> <kbd>K</kbd> | open the codex |
| <kbd>⌘</kbd> <kbd>S</kbd> | inscribe the current augury |
| <kbd>⌘</kbd> <kbd>/</kbd> | cycle the sample offerings |
| <kbd>?</kbd> | the rite (help) |
| <kbd>M</kbd> | toggle ambient drone |
| <kbd>Esc</kbd> | dismiss any overlay |

## what AUGUR actually measures

The lexicon is curated; the data is honest. AUGUR computes (across roughly every language with curly braces, indentation, or both):

- **Length of the Thread** — total weight of the offering
- **Cardinal Tension** — branching density (a rough cyclomatic proxy)
- **Depth of the Well** — maximum nesting depth (brackets *and* indentation)
- **Limbs and Branches** — named functions / methods
- **Marginalia** — comment-to-code ratio
- **Lexical Wilderness** — unique identifiers ÷ total identifiers
- **The Open Door** — null/undefined/option-handling density
- **Wind in the Rafters** — spread / rest usage
- **Marks of Postponement** — TODO/FIXME/HACK/XXX
- **Watchtowers** — `try` / `catch` density
- **Pattern-Glyphs** — regular expressions
- **The Forked Path** — ternaries
- **Echo of the Self** — `this.` / `self.` self-references
- **Unsung Numbers** — magic numbers with no name
- **Restlessness** — Shannon entropy of the character stream
- **Friction** — operator density
- **Far Horizons** — lines beyond column 100

Each metric is normalized into an *aspect*, the dominant aspect determines the prophetic register and the sigil's hue, and a Mulberry32 PRNG seeded from the offering's SHA-256 weaves a stanza or two from the curated lexicon.

The output is deterministic. The same code, on any machine, in any year, will receive the same name, the same sigil, the same prophecy.

This matters. Divination requires repeatability or it becomes mere prediction.

## the sigil

Each augury wears a procedurally generated sigil — concentric rings, runes, polygons, central glyph — all drawn from the hash. There are roughly 10⁸ distinct sigils. You will almost certainly never see two alike. Click **▣ export** to render the sigil as a PNG you can keep, print, or hang above your standup.

## the codex

The codex is a small grimoire of inscriptions you choose to keep.

- It lives in your browser's IndexedDB. It does not leave this machine.
- Each inscription stores the augury *and* the first 320 characters of the offering, so you can re-read it later.
- `⤓ export all` will give you a JSON file. `✕ purge` will give you nothing.

## permalinks

Any offering is encodable as a permalink — `?o=<base64>` after the `#`. The augury reconstitutes itself on load. You may share a fragment with a colleague this way; the augur will produce identical augury on their machine.

## hidden things

There are at least four secret words. There is at least one keyboard sequence. The augur will know when you have found them.

## philosophy

Static analysis is honest but cold. LLMs are warm but unreliable. AUGUR is a small wager: that honest measurement, curated language, and a little theatre can produce something **useful** in the way fortune cookies are useful — which is to say, occasionally, accidentally, profoundly.

The augur is not always right.

She is, however, always *consistent*.

## stack

- vanilla HTML / CSS / ES modules
- no framework, no transpiler, no bundler
- Web Crypto for SHA-256
- IndexedDB for the codex
- Canvas 2D for the particle field
- Web Audio for the drone
- SVG for everything else
- ~1700 lines, including comments
- one apostrophe of irony per 200 lines

## license

MIT. The augur belongs to no one.

---

<p align="center"><em>the augur sees what the lexer cannot. and occasionally, what is not there.</em></p>
