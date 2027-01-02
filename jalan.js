'use strict';
/* EXPLORE-IN landing page, for on the road (160). Loaded by site.js after the page itself.
   jalan = road mode: one stop at a time in big letters with a Google Maps button · offline = keep this trip on the phone (sw.js, only after the visitor asks for it)
   bawa = what to pack, worked out while publishing (ui/js/09f-jalan.js). Location is only used on the phone itself, and only after a tap.
   Every part can be switched off in the dashboard (Landing > Fitur interaktif) */
window.EIJALAN = X => {
  const { $, $$, W, C, IMG, st, byId, arr, esc, t, tx, ic, rp, store, dlg, fx, kmB, ROADF, view, rich, tixT, cekT, tHref, ROOT, tipT, D } = X;
  Object.assign(W, {
    jlB: ['Mode jalan', 'Road mode'], jlS: ['Simpan buat offline', 'Save for offline'], jlX: ['Hapus simpanan', 'Remove the saved copy'], jlW: ['Nyimpen', 'Saving'], jlY: ['Kesimpan di HP lu, {n} MB. Tetap kebuka tanpa sinyal, cuma gambar petanya yang butuh internet.', 'Saved on your phone, {n} MB. It opens without signal; only the map picture needs internet.'],
    jlE: ['Belum kesimpan. Cek sinyal atau sisa memori, terus coba lagi.', 'Not saved. Check your signal or storage, then try again.'], jlO: ['Lu lagi offline. Ini versi yang kesimpan di HP lu.', 'You are offline. This is the copy saved on your phone.'], jlD: ['Simpanannya udah dihapus.', 'The saved copy is gone.'],
    jlN: ['Berikutnya', 'Next stop'], jlP: ['Rencana sampai', 'Planned arrival'], jlG: ['Buka Google Maps', 'Open Google Maps'], jlA: ['Udah sampai', 'I am here'], jlK: ['Balik satu', 'One back'], jlF: ['Semua titik beres.', 'Every stop done.'], jlFp: ['Hati-hati di jalan pulang.', 'Ride home safe.'], jlR: ['Mulai lagi', 'Start again'],
    jlM: ['Hitung jarak dari sini', 'Distance from here'], jlMe: ['± {k} km dari posisi lu', '± {k} km from you'], jlMx: ['Lokasinya gak kebaca. Cek izin lokasi di HP lu.', 'Location unavailable. Check the permission on your phone.'], jlMp: ['Posisi lu cuma dihitung di HP ini, gak dikirim ke mana-mana.', 'Your position stays on this phone.'],
    jlC: ['Ganti terang atau gelap', 'Switch light or dark'], jlL: ['Semua titik hari ini', 'All stops today'], jlZ: ['Layar tetap nyala selama mode ini kebuka.', 'The screen stays on while this is open.'],
    bwT: ['Yang perlu *dibawa.*', 'What to *pack.*'], bwP: ['Disusun dari tempat dan jam di trip ini. Centangnya kesimpan di HP lu.', 'Based on the places and hours of this trip. Your ticks stay on your phone.'], bwN: ['{a} dari {b} siap', '{a} of {b} packed'], bw_air: ['ada air terjun', 'waterfall on the way'], bw_pantai: ['ada pantai', 'beach on the way'], bw_bukit: ['ada bukit atau desa', 'hills or villages'], bw_pagi: ['mulai sebelum terang', 'starts before light'], bw_sore: ['pulang setelah gelap', 'back after dark'], bw_hujan: ['lagi musim hujan', 'rainy season now'], bw_inap: ['ada menginap', 'overnight stay'] });
  const get = (k, d) => { try { return JSON.parse(store.get(k)) ?? d; } catch { return d; } }, put = (k, v) => store.set(k, JSON.stringify(v));
  const nm = 'ei-jalan', okSW = () => fx('offline') && 'serviceWorker' in navigator && 'caches' in window && top === window && !C.preview;
  /* ===== offline copy ===== */
  const regOf = async () => (await navigator.serviceWorker.getRegistrations()).filter(r => (r.active || r.waiting || r.installing)?.scriptURL === new URL('sw.js', ROOT).href);
  const tell = async m => { for (const r of await regOf()) (r.active || r.waiting || r.installing)?.postMessage(m); };
  const wipe = async () => { await tell('stop'); for (const r of await regOf()) await r.unregister(); await new Promise(r => setTimeout(r, 150)); await caches.delete(nm); store.set('ei_off', '{}'); };
  const file = m => { const g = IMG[m]; return !g ? '' : arr(g.v).includes(960) && g.w > 960 ? g.f.replace(/\.jpg$/, '_960.jpg') : g.f; };
  const shots = x => [...new Set([x.cover, ...arr(x.photos), ...x.plan.flatMap(d => d.stops.map(s => s.img))])].map(file).filter(Boolean).map(f => new URL('isi/media/' + f, ROOT).href);
  const sig = x => JSON.stringify(x).length + '|' + shots(x).join().length + '|' + (C.key || '');
  async function save(x, say) {
    const abs = u => new URL(u, ROOT).href, here = location.origin;
    const core = new Set([abs(tHref(x.slug)), abs('./'), abs('trips'), abs('isi/content.json'), abs('vendor/leaflet/leaflet.js'), abs('vendor/leaflet/leaflet.css'), ...$$('link[rel=stylesheet][href],script[src]').map(e => e.href || e.src), ...performance.getEntriesByType('resource').map(e => e.name)].filter(u => u.startsWith(here) && !/\/isi\/media\//.test(u) && !/\/sw\.js/.test(u)).map(u => u.split('#')[0]));
    await navigator.serviceWorker.register(abs('sw.js'), { scope: ROOT }); await tell('go'); const c = await caches.open(nm), L = [...core, ...shots(x)]; let n = 0, size = 0;
    const one = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) { if (core.has(u) && !/\/trips$/.test(u)) throw Error(u); return; } const b = await r.blob(); size += b.size; await c.put(u, new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || b.type } })); say?.(++n, L.length); };
    for (let i = 0; i < L.length; i += 4) await Promise.all(L.slice(i, i + 4).map(one));
    const o = get('ei_off', {}); o[x.slug] = { b: size, s: sig(x) }; put('ei_off', o); return size;
  }
  async function drop(x) { const o = get('ei_off', {}); delete o[x.slug]; if (!Object.keys(o).length) return wipe(); put('ei_off', o);
    const keep = new Set(Object.keys(o).flatMap(s => byId[s] ? shots(byId[s]) : [])), c = await caches.open(nm); for (const u of shots(x)) if (!keep.has(u)) await c.delete(u); await c.delete(new URL(tHref(x.slug), ROOT).href); }
  function bar(x) { const el = $('#jl'); if (!el) return; const road = fx('jalan') && x.plan.some(d => d.stops.some(s => !s.edge)), off = okSW(); if (!road && !off) { el.innerHTML = ''; return; }
    el.className = 'jl'; el.innerHTML = `${road ? `<button type="button" class="btn sm" data-jl>${ic('route')} ${t('jlB')}</button>` : ''}${off ? '<button type="button" class="tlink" data-jo></button><p class="fine" role="status" data-js></p>' : ''}`;
    const b = $('[data-jl]', el); if (b) b.onclick = () => road_(x.slug); if (!off) return; const o = $('[data-jo]', el), s = $('[data-js]', el), mb = n => (n / 1048576).toLocaleString(document.documentElement.lang === 'en' ? 'en' : 'id', { maximumFractionDigits: 1 });
    const draw = () => { const h = get('ei_off', {})[x.slug]; o.innerHTML = h ? `${ic('x')} ${t('jlX')}` : `${ic('mark')} ${t('jlS')}`; s.textContent = h ? (navigator.onLine ? t('jlY').replace('{n}', mb(h.b)) : t('jlO')) : ''; };
    draw(); o.onclick = async () => { if (o.getAttribute('aria-disabled') === 'true') return; o.setAttribute('aria-disabled', 'true'); try { if (get('ei_off', {})[x.slug]) { await drop(x); draw(); s.textContent = t('jlD'); } else { s.textContent = t('jlW') + '…'; await save(x, (a, n) => { s.textContent = `${t('jlW')} ${a} / ${n}`; }); draw(); } } catch (e) { console.warn(e); draw(); s.textContent = t('jlE'); } o.removeAttribute('aria-disabled'); };
    const h = get('ei_off', {})[x.slug]; if (h && navigator.onLine && h.s !== sig(x)) save(x).then(draw, () => { }); // the trip changed since it was saved: refresh the copy quietly
    onLine = draw; }
  let onLine = null; addEventListener('online', () => onLine?.()); addEventListener('offline', () => onLine?.());
  if (!fx('offline') && 'serviceWorker' in navigator && 'caches' in window && top === window && store.get('ei_off') && store.get('ei_off') !== '{}') wipe().catch(() => { }); // switched off in the dashboard: nothing stays behind
  /* ===== road mode ===== */
  function road_(slug) { const x = view(byId[slug]), key = 'ei_jl_' + slug, S_ = get(key, { d: st.day || 0, i: 0 }); let pos = null, bad = false, wid = null, lock = null;
    S_.d = Math.min(S_.d, x.plan.length - 1); const L = () => x.plan[S_.d].stops.filter(s => !s.edge); S_.i = Math.min(S_.i, L().length);
    const dk = store.get('ei_jlc') || (new Date().getHours() >= 18 || new Date().getHours() < 6 ? 'd' : 'l');
    const d = dlg(`<div class="jd-h"><h2>${t('jlB')}</h2><button type="button" data-c aria-label="${t('jlC')}">${ic('sun')}</button><button type="button" data-x aria-label="${t('close')}">${ic('x')}</button></div><div class="jd-b"></div>`, 'jd'); d.dataset.c = dk; const B = $('.jd-b', d);
    const gm = s => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(s.lat != null ? s.lat + ',' + s.lon : s.name + ', Lombok');
    const keep = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { } }, vis = () => { if (!document.hidden) keep(); }; keep(); document.addEventListener('visibilitychange', vis);
    const draw = foc => { put(key, { d: S_.d, i: S_.i }); const P = L(), s = P[S_.i], n = P.length, km = s && pos && s.lat != null ? kmB(pos, s) * ROADF : null;
      B.innerHTML = `${x.plan.length > 1 ? `<div class="sg jd-d" role="group" aria-label="${t('days')}">${x.plan.map((_, i) => `<button type="button" data-d="${i}" aria-pressed="${i === S_.d}">${t('dayN')} ${i + 1}</button>`).join('')}</div>` : ''}<div class="jd-p" aria-hidden="true">${P.map((_, i) => `<i class="${i < S_.i ? 'ok' : i === S_.i ? 'on' : ''}"></i>`).join('')}</div>
        ${s ? `<div aria-live="polite"><p class="jd-k">${t('jlN')} · ${S_.i + 1} ${t('ofN')} ${n}</p><p class="jd-n" tabindex="-1">${esc(s.name)}</p>${s.t ? `<p class="jd-t">${t('jlP')} <b>${esc(s.t)}</b></p>` : ''}${km != null ? `<p class="jd-t"><b>${t('jlMe').replace('{k}', km < 10 ? (Math.round(km * 10) / 10).toLocaleString(document.documentElement.lang === 'en' ? 'en' : 'id') : Math.round(km))}</b></p>` : ''}</div>${s.tix || arr(s.tips).length ? `<div class="meta">${s.tix ? `<span>${ic('tick')} ${t('tix')} ${tixT(s.tix)}${cekT(s.tix)}</span>` : ''}${tipT(s.tips)}</div>` : ''}
        <div class="jd-a"><a class="btn" href="${esc(gm(s))}" target="_blank" rel="noopener noreferrer">${ic('pin')} ${t('jlG')}</a><button type="button" class="btn light" data-n>${ic('ok')} ${t('jlA')}</button></div>` : `<p class="jd-n" tabindex="-1">${t('jlF')}</p><p class="jd-t">${t('jlFp')}</p><div class="jd-a"><button type="button" class="btn light" data-r>${t('jlR')}</button></div>`}
        <div class="jd-m">${S_.i ? `<button type="button" class="tlink" data-k>${ic('left')} ${t('jlK')}</button>` : ''}${s && s.lat != null && navigator.geolocation && !pos ? `<button type="button" class="tlink" data-g>${ic('pin')} ${t('jlM')}</button>` : ''}</div>${bad ? `<p class="fine" role="status">${t('jlMx')}</p>` : pos ? `<p class="fine">${t('jlMp')}</p>` : ''}
        <h3>${t('jlL')}</h3><ol class="jd-l">${P.map((q, i) => `<li><button type="button" data-i="${i}" ${i === S_.i ? 'aria-current="step"' : ''}><span>${i < S_.i ? ic('ok') : i + 1}</span><b>${esc(q.name)}</b><small>${esc(q.t || '')}</small></button></li>`).join('')}</ol>${navigator.wakeLock ? `<p class="fine">${t('jlZ')}</p>` : ''}`;
      const to = i => { S_.i = i; draw(1); d.scrollTo?.(0, 0); B.scrollTop = 0; }; $$('[data-d]', B).forEach(b => b.onclick = () => { S_.d = +b.dataset.d; S_.i = 0; draw(); $(`[data-d="${S_.d}"]`, B).focus(); }); $$('[data-i]', B).forEach(b => b.onclick = () => to(+b.dataset.i)); const on = (q, f) => { const e = $(q, B); if (e) e.onclick = f; }; on('[data-n]', () => to(S_.i + 1)); on('[data-k]', () => to(S_.i - 1)); on('[data-r]', () => to(0));
      on('[data-g]', () => { bad = false; wid = navigator.geolocation.watchPosition(g => { const first = !pos; pos = { lat: g.coords.latitude, lon: g.coords.longitude }; if (first || !B.contains(document.activeElement)) draw(first); }, () => { if (wid != null) navigator.geolocation.clearWatch(wid); wid = null; if (!pos) { bad = true; draw(); $('[data-g]', B)?.focus(); } }, { enableHighAccuracy: false, maximumAge: 30000, timeout: 15000 }); });
      if (foc) $('.jd-n', B).focus({ preventScroll: true }); };
    $('[data-c]', d).onclick = () => { d.dataset.c = d.dataset.c === 'd' ? 'l' : 'd'; store.set('ei_jlc', d.dataset.c); };
    d.addEventListener('close', () => { if (wid != null) navigator.geolocation.clearWatch(wid); document.removeEventListener('visibilitychange', vis); lock?.release?.().catch(() => { }); }); draw(); }
  /* ===== what to pack ===== */
  function pack(x) { const el = $('#bw'); if (!el) return; const rain = [11, 12, 1, 2, 3, 4].includes(new Date().getMonth() + 1), L = fx('bawa') ? arr(x.bawa).filter(b => b.w !== 'hujan' || rain) : []; if (!L.length) { el.innerHTML = ''; return; } const key = 'ei_bw_' + x.slug, on = new Set(get(key, []));
    const cnt_ = () => t('bwN').replace('{a}', L.filter(b => on.has(b.k)).length).replace('{b}', L.length);
    el.className = 'bw'; el.innerHTML = `<div class="bw-h"><div><h2>${rich(t('bwT'))}</h2><p>${t('bwP')}</p></div><p class="bw-n" role="status">${cnt_()}</p></div><ul>${L.map(b => `<li><label><input type="checkbox" value="${esc(b.k)}" ${on.has(b.k) ? 'checked' : ''}><span><b>${esc(tx(b.t))}</b>${W['bw_' + b.w] ? `<small>${t('bw_' + b.w)}</small>` : ''}</span></label></li>`).join('')}</ul>`;
    $$('input', el).forEach(i => i.onchange = () => { i.checked ? on.add(i.value) : on.delete(i.value); put(key, [...on]); $('.bw-n', el).textContent = cnt_(); }); }
  return { trip() { const x = byId[st.trip]; if (x) { bar(x); pack(x); } } };
};
