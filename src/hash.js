// augur · hash
// SHA-256 of a string, hex-encoded. Used to anchor every augury to its offering.

const encoder = new TextEncoder();

export async function sha256Hex(text) {
  const bytes = encoder.encode(text);
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// derive a 32-bit seed (signed) from the first 8 hex chars
export function seedFromHex(hex) {
  return parseInt(hex.slice(0, 8), 16) >>> 0;
}

// fold the hash into N integer accumulators — useful for distinct PRNG streams
// (sigil vs prophecy vs aspect) so they don't tangle.
export function streams(hex, n = 4) {
  const out = new Array(n);
  const chunk = Math.floor(hex.length / n);
  for (let i = 0; i < n; i++) {
    out[i] = parseInt(hex.slice(i * chunk, i * chunk + 8), 16) >>> 0;
  }
  return out;
}

// short, pronounceable id — for sigil labels in the UI ("ach-vor-leth")
const SYLL = [
  "ach", "ael", "ai", "an", "ar", "as", "ath", "av",
  "bel", "ber", "bor", "bra",
  "cor", "cyr",
  "del", "dor", "dra", "dru",
  "eis", "eli", "en", "er", "eth",
  "fae", "fal", "fer", "fyr",
  "gal", "gor", "gra",
  "hel", "hyr",
  "ir", "is", "ith",
  "kal", "kel", "kor", "kyr",
  "lan", "leth", "lor", "lyn",
  "mar", "mor", "mira", "myr",
  "nar", "neth", "nor", "nyx",
  "obr", "or", "os",
  "pra", "phae",
  "quel", "quor",
  "ren", "ros", "rul",
  "sael", "ser", "syl",
  "tar", "tel", "ther", "tor",
  "ul", "ur",
  "vael", "ver", "vor", "vyr",
  "weth", "wor",
  "xan", "xyl",
  "yan", "yel", "yor",
  "zel", "zor",
];

export function nameFromHex(hex, parts = 3) {
  const out = [];
  for (let i = 0; i < parts; i++) {
    const idx = parseInt(hex.slice(i * 4, i * 4 + 4), 16) % SYLL.length;
    out.push(SYLL[idx]);
  }
  // capitalize first syllable
  out[0] = out[0][0].toUpperCase() + out[0].slice(1);
  return out.join("-");
}

// six-char glyph id (zero-padded hash slice with extra checksum letter)
export function glyphId(hex) {
  const slice = hex.slice(0, 6).toUpperCase();
  const sum = [...slice].reduce((a, c) => a + c.charCodeAt(0), 0);
  const tail = String.fromCharCode(65 + (sum % 26));
  return slice + "·" + tail;
}
