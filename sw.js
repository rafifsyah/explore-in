'use strict';
/* EXPLORE-IN: only installed after a visitor presses "Simpan buat offline" on a trip page (jalan.js); removed again with "Hapus simpanan".
   Pages, text and looks: the internet first, the saved copy when there is no signal (or after 4 seconds of weak signal). Photos: the saved copy first. Nothing outside this site is touched. */
const N = 'ei-jalan', PH = /\/isi\/media\/([0-9a-f]{32})(?:_\d+)?\.jpg$/;
let off = false; addEventListener('message', e => { off = e.data === 'stop'; }); // the copy is being removed: write nothing any more
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
const find = async test => { if (off || !await caches.has(N)) return; const c = await caches.open(N); for (const k of await c.keys()) if (test(new URL(k.url))) return c.match(k); };
async function photo(rq, id) { const c = await caches.open(N), h = await c.match(rq.url); if (h) return h; try { return await fetch(rq); } catch { return await find(u => PH.exec(u.pathname)?.[1] === id) || Response.error(); } } // any saved width of the same photo
async function rest(rq, ev) { const u = new URL(rq.url), url = u.href.split('#')[0], nav = rq.mode === 'navigate', c = await caches.open(N);
  const old = async () => await c.match(url) || (nav ? await find(k => /\/trip(\/[^/]+\/|\.html)?$/.test(k.pathname)) || await c.match(registration.scope) : await c.match(url, { ignoreSearch: true }));
  const net = fetch(rq).then(r => { if (r.ok && !r.redirected && r.type === 'basic') { const k = r.clone(); ev.waitUntil((async () => { if (off) return; if (/\.(js|css)$/.test(u.pathname)) for (const q of await c.keys()) { const z = new URL(q.url); if (z.pathname === u.pathname && z.search !== u.search) await c.delete(q); } if (!off) await c.put(url, k); })().catch(() => { })); } return r; });
  net.catch(() => { }); const slow = new Promise(r => setTimeout(r, 4000)).then(old);
  try { return await Promise.race([net, slow.then(h => h || net)]); } catch { return await old() || Response.error(); } }
addEventListener('fetch', e => { const rq = e.request, u = new URL(rq.url); if (off || rq.method !== 'GET' || u.origin !== location.origin || rq.headers.has('range') || /\.(mp4|m4a)$|\/sw\.js$/.test(u.pathname)) return; const m = PH.exec(u.pathname); e.respondWith(m ? photo(rq, m[1]) : rest(rq, e)); });
