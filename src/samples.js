// augur · samples
// a small cycle of offerings, each with its own personality —
// chosen so the augur has something to say about each.

export const SAMPLES = [
  {
    name: "a quiet python",
    code: `def fibonacci(n):
    """Return the n-th fibonacci number."""
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a


def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True
`,
  },
  {
    name: "an anxious javascript",
    code: `async function fetchUser(id) {
  try {
    const r = await fetch(\`/api/users/\${id}\`);
    if (!r.ok) throw new Error(\`HTTP \${r.status}\`);
    const data = await r.json();
    return data?.user ?? null;
  } catch (err) {
    console.error("user load failed", err);
    return null;
  }
}

async function loadDashboard(userId) {
  const user = await fetchUser(userId);
  if (!user) return { ok: false, reason: "no user" };
  const [orders, prefs] = await Promise.all([
    fetch(\`/api/orders?u=\${userId}\`).then(r => r.json()).catch(() => []),
    fetch(\`/api/prefs?u=\${userId}\`).then(r => r.json()).catch(() => ({})),
  ]);
  return { ok: true, user, orders, prefs };
}
`,
  },
  {
    name: "a brutalist rust",
    code: `use std::collections::HashMap;

pub struct LRU<K, V> {
    cap: usize,
    map: HashMap<K, V>,
    order: Vec<K>,
}

impl<K: Eq + std::hash::Hash + Clone, V> LRU<K, V> {
    pub fn new(cap: usize) -> Self {
        Self { cap, map: HashMap::new(), order: Vec::with_capacity(cap) }
    }

    pub fn get(&mut self, k: &K) -> Option<&V> {
        if self.map.contains_key(k) {
            self.touch(k);
            self.map.get(k)
        } else {
            None
        }
    }

    pub fn put(&mut self, k: K, v: V) {
        if self.map.contains_key(&k) {
            self.touch(&k);
        } else if self.map.len() >= self.cap {
            if let Some(evict) = self.order.first().cloned() {
                self.order.remove(0);
                self.map.remove(&evict);
            }
        }
        self.order.push(k.clone());
        self.map.insert(k, v);
    }

    fn touch(&mut self, k: &K) {
        if let Some(p) = self.order.iter().position(|x| x == k) {
            let x = self.order.remove(p);
            self.order.push(x);
        }
    }
}
`,
  },
  {
    name: "a cluttered go",
    code: `package main

import (
\t"context"
\t"errors"
\t"fmt"
\t"sync"
\t"time"
)

// TODO(seb): rate-limit; the upstream complained last quarter
// FIXME: handle ctx cancellation in worker loop
// TODO: pull this out into its own package

type Job struct {
\tID      string
\tPayload []byte
\tRetries int
}

type Pool struct {
\tmu      sync.Mutex
\tworkers int
\tqueue   chan Job
\tdone    chan struct{}
}

func New(workers int, buf int) *Pool {
\treturn &Pool{
\t\tworkers: workers,
\t\tqueue:   make(chan Job, buf),
\t\tdone:    make(chan struct{}),
\t}
}

func (p *Pool) Submit(j Job) error {
\tselect {
\tcase p.queue <- j:
\t\treturn nil
\tcase <-time.After(2 * time.Second):
\t\treturn errors.New("pool: submit timeout")
\t}
}

func (p *Pool) Run(ctx context.Context, handle func(Job) error) {
\tvar wg sync.WaitGroup
\tfor i := 0; i < p.workers; i++ {
\t\twg.Add(1)
\t\tgo func() {
\t\t\tdefer wg.Done()
\t\t\tfor j := range p.queue {
\t\t\t\tif err := handle(j); err != nil {
\t\t\t\t\t// XXX swallowed
\t\t\t\t\tfmt.Println("worker err", err)
\t\t\t\t}
\t\t\t}
\t\t}()
\t}
\twg.Wait()
\tclose(p.done)
}
`,
  },
  {
    name: "a single, perfect breath",
    code: `// kept like a stone in a pocket.
const compose = (...fs) => x => fs.reduceRight((acc, f) => f(acc), x);
`,
  },
];

let cursor = 0;

export function nextSample() {
  const s = SAMPLES[cursor % SAMPLES.length];
  cursor++;
  return s;
}

export function currentSampleIndex() { return (cursor - 1 + SAMPLES.length) % SAMPLES.length; }
