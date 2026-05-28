// augur · prng
// mulberry32 — small, deterministic, good enough for divination.
// (the augur is not cryptographic; she sees in patterns, not in proofs.)

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class PRNG {
  constructor(seed) {
    this.rand = mulberry32(seed);
  }
  /** float in [0, 1) */
  next() { return this.rand(); }
  /** float in [min, max) */
  float(min, max) { return min + this.rand() * (max - min); }
  /** integer in [min, max] inclusive */
  int(min, max) { return Math.floor(this.rand() * (max - min + 1)) + min; }
  /** pick one element of an array */
  pick(arr) { return arr[Math.floor(this.rand() * arr.length)]; }
  /** pick `k` distinct elements (returns shorter if k > arr.length) */
  pickN(arr, k) {
    const a = arr.slice();
    const out = [];
    const n = Math.min(k, a.length);
    for (let i = 0; i < n; i++) {
      const j = Math.floor(this.rand() * a.length);
      out.push(a.splice(j, 1)[0]);
    }
    return out;
  }
  /** weighted pick: items as [item, weight] tuples */
  weighted(items) {
    let total = 0;
    for (const [, w] of items) total += w;
    let r = this.rand() * total;
    for (const [item, w] of items) {
      r -= w;
      if (r <= 0) return item;
    }
    return items[items.length - 1][0];
  }
  /** true with probability p */
  chance(p) { return this.rand() < p; }
  /** gaussian-ish via box-muller (clamped) */
  gauss(mean = 0, stdev = 1) {
    const u = 1 - this.rand();
    const v = this.rand();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return mean + z * stdev;
  }
  /** shuffle (in place) */
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
}
