'use strict';
// EXPLORE-IN landing page. Shows isi/content.json (written by "Terbitkan" in the dashboard) and nothing else
(async () => {
  const root = document.getElementById('root'), $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  let lang = store.get('ei_lang') || (/^(id|ms)/i.test(navigator.language) ? 'id' : 'en');
  const P = { arr: '<path d="M7 17 17 7M9 7h8v8"/>', right: '<path d="M4 12h16m-6-6 6 6-6 6"/>', left: '<path d="M20 12H4m6-6-6 6 6 6"/>', mark: '<path d="M6 4h12v17l-6-4-6 4z"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', vid: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', drone: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><rect x="9" y="9.5" width="6" height="5" rx="1.5"/><path d="M7 8l2 2M17 8l-2 2M7 16l2-2M17 16l-2-2"/>', tick: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>' };
  // two pages: the home page and "trips" (every trip, with filters). Links back home are relative, so the preview under /preview/ works the same
  // three pages from one file: home, "trips" (every trip, with filters) and "trip?t=<slug>" (the notes of one trip)
  const NF = document.documentElement.hasAttribute('data-nf'), PAGE = NF ? 'trip' : /\/trips(\.html)?\/?$/.test(location.pathname) ? 'trips' : /\/trip(\.html)?\/?$/.test(location.pathname) ? 'trip' : 'home', H0 = PAGE === 'home' ? '' : './';
  const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  // motion: CSS draws it; JS only decides. Reduced motion = no movement, no parallax, no view transitions
  const RM = matchMedia('(prefers-reduced-motion: reduce)'), still = () => RM.matches, motionMs = ms => still() ? 0 : ms;
  const arr = a => Array.isArray(a) ? a.filter(v => v != null) : [];
  const tHref = s => 'trip?t=' + encodeURIComponent(s); // a trip's own page: real links everywhere (new tab, copy link, crawlers)
  const LOGO = '<img src="brand/c2-symbol.png" width="480" height="504" alt="EXPLORE-IN">'; // the brand logo file (Brand Guidelines): never typed again
  // fixed words of the page: [Indonesian, English]. Your own texts come from the dashboard
  const W = {
    soonT: ['Segera *hadir.*', 'Coming *soon.*'], soonP: ['Catatan trip-nya lagi disiapin. Mampir lagi nanti, ya.', "The trip notes are on their way. Check back a little later."],
    prev: ['Pratinjau. Versi ini belum terbit dan cuma lu yang bisa lihat.', "Preview. This version isn't published and only you can see it."],
    nTrips: ['Trip', 'Trips'], nPlaces: ['Tempat', 'Places'], nAbout: ['Tentang gua', 'About'], nFaq: ['Perlu tahu', 'Good to know'], saved: ['Tersimpan', 'Saved'], menu: ['Menu', 'Menu'],
    find: ['Lihat trip-nya', 'See the trips'], help: ['Bantu pilihin', 'Help me pick'], read: ['Buka catatan trip', 'Open the trip notes'], from: ['Dari lapangan', 'From the field'],
    sTrips: ['Trip pilihan', 'Picked trips'], all: ['Semua', 'All'], done: ['Sudah dijalani', 'Really travelled'], idea: ['Ide trip', 'Trip idea'],
    day: ['hari', 'day|days'], night: ['malam', 'night|nights'], stop: ['tempat', 'stop|stops'], ppl: ['orang', 'person|people'], half: ['Setengah hari', 'Half day'],
    est: ['Perkiraan biaya', 'Trip budget'], estN: ['Dari trip gua sendiri, bukan harga paket', 'From my own trip, not a tour price'], noEst: ['Biaya belum dicatat', 'Costs not noted yet'], sNotes: ['Catatan trip', 'The trip notes'], pickT: ['Pilih trip', 'Pick a trip'], dayN: ['Hari', 'Day'], start: ['Mulai dari', 'Starts at'], end: ['Selesai di', 'Ends at'], tix: ['Tiket', 'Ticket'], free: ['gratis', 'free'],
    perO: ['/ orang', '/ person'], perK: ['/ kendaraan', '/ vehicle'], tileOff: ['Peta dasar belum kemuat. Cek internet, lalu coba lagi.', 'The base map did not load. Check the connection, then try again.'], tileRe: ['Coba lagi', 'Try again'], mapN: ['Garisnya cuma nunjukin urutan, bukan rute jalan.', 'The line shows the order, not the road.'], mapR: ['Rute jalan dari OpenStreetMap, bisa sedikit beda sama jalan yang gua lewatin.', 'Road route from OpenStreetMap. It may differ a little from the way I went.'], mapRd: ['Rute jalan', 'Road route'], mapOff: ['Peta butuh internet.', 'The map needs internet.'],
    sBudget: ['Rincian biaya', 'The budget'], bT: ['Berapa yang *beneran keluar.*', 'What it *actually cost.*'], bP: ['Ini yang gua keluarin waktu itu. Pakai sebagai gambaran, bukan tarif resmi.', 'This is what I spent at the time. Use it as a guide, not official prices.'], grp: ['Per grup', 'Per group'], one: ['Per orang', 'Per person'], tot: ['Total', 'Total'], bF: ['Pengeluaran yang nggak gua catat nggak ikut dihitung. Harga bisa berubah, cek lagi sebelum berangkat.', "Anything I didn't note isn't included. Prices change, so check again before you go."],
    sPlaces: ['Tempat', 'Places'], pT: ['Tempat yang *layak dituju.*', 'Places *worth the ride.*'], pP: ['Waktu terbaik dan harga tiket dari kunjungan gua.', 'Best times and ticket prices from my own visits.'],
    sIdeas: ['Ide trip', 'Trip ideas'], iT: ['Belum dijalanin, *udah dirancang.*', 'Not travelled yet, *but planned.*'], iP: ['Rute yang gua rancang tapi belum gua coba. Jarak dan biayanya masih perkiraan.', "Routes I've planned but not tried yet. Distances and costs are estimates."],
    sAbout: ['Hai, gua', "Hey, I'm"], sFaq: ['Perlu tahu', 'Good to know'], faqT: ['Beberapa hal *sebelum berangkat.*', 'A few things *before you go.*'],
    dStay: ['Nginep di sini', 'Stayed the night here'], dFood: ['Makan & ngopi di sini', 'Ate & had coffee here'],
    pack: ['Paket rute', 'Route package'], plnT: ['Rencana', 'Planned'], pkK: ['Paket rute · rancangan gua', 'Route package · my design'], pkNote: ['Rute saran dari tempat-tempat yang udah gua datangi, fotonya juga dari kunjungan itu. Jam dan biaya masih perkiraan.', "A suggested route through places I've been to; the photos are from those visits. Times and costs are estimates."], fPlan: ['Rencana gua', 'My plans'], nxK: ['Trip berikutnya', 'Next trips'], nxP: ['Rute yang mau gua jalanin. Belum ada ceritanya, baru rencana.', "Routes I'm about to travel. No story yet, just the plan."], tipL: ['Tips', 'Tip'], plK: ['Rencana · belum gua jalanin', 'Plan · not travelled yet'], plLead: ['Rute yang gua rancang tapi belum gua jalanin. Jam, durasi, dan biaya di sini masih perkiraan, nanti gua perbarui setelah jalan.', "A route I planned but haven't travelled yet. Times, stays and costs here are estimates; I'll update them after the trip."], plCard: ['Rute rancangan, belum gua jalanin.', "A planned route, not travelled yet."], estT: ['perkiraan', 'estimate'], estP: ['Perkiraan dari rencana gua, bukan harga tour', 'Estimated from my plan, not a tour price'], stayM: ['± {n} di sini', '± {n} here'],
    bPp: ['Ini perkiraan dari rencana yang gua susun: tiket, bensin, dan makan. Pakai sebagai gambaran.', 'This is the estimate from the plan I put together: tickets, fuel and food. Use it as a guide.'], bFp: ['Penginapan dan pengeluaran lain belum termasuk kalau nggak gua catat. Harga bisa berubah, cek lagi sebelum berangkat.', "Stays and other costs aren't included unless I noted them. Prices change, so check again before you go."],
    nFoot: ['Footage', 'Footage'], sFoot: ['Dari footage', 'From the footage'], fT: ['Semua dari *kamera sendiri.*', 'All from *my own camera.*'], fP: ['Foto, video, dan drone dari trip yang beneran gua jalanin di Lombok. Tanpa foto stok, tanpa filter berlebihan.', 'Photos, video and drone shots from trips I really took around Lombok. No stock images, no heavy filters.'],
    stPh: ['foto', 'photos'], stVid: ['jam video', 'hours of video'], stPl: ['tempat dikunjungi', 'places visited'], stDr: ['hari terbang drone', 'days with the drone'], vid: ['Video', 'Video'], drn: ['Drone', 'Drone'], more: ['Lihat lebih banyak', 'Show more'], allT: ['Semua trip', 'All trips'], flt: ['Filter:', 'Filter:'],
    endK: ['Nggak harus semua sekaligus', 'No need to see it all in one go'], endT: ['Satu trip yang pas *udah cukup.*', 'One good trip *is plenty.*'], save: ['Simpan', 'Save'], unsave: ['Hapus dari tersimpan', 'Remove from saved'], svT: ['Trip *tersimpan*', 'Saved *trips*'], svE: ['Belum ada yang disimpan. Tekan ikon penanda di kartu trip buat nyimpen di perangkat ini.', 'Nothing saved yet. Press the bookmark on a trip card to keep it on this device.'],
    adjBtn: ['Sesuaikan trip ini', 'Make it your own'], adjDone: ['Selesai', 'Done'], adjReset: ['Balik ke rute asli', 'Back to the original'], adjHelp: ['Lewati tempat yang nggak lu mau, atau tambah tempat lain. Jarak, jam, dan biayanya dihitung ulang. Cuma disimpan di perangkat ini.', "Skip the places you don't want, or add others. The distance, times and costs update with it. Only saved on this device."],
    adjMine: ['Versi lu:', 'Your version:'], adjMineT: ['Tambahan lu', 'Your addition'], adjSkip: ['Lewati', 'Skip'], adjDel: ['Hapus', 'Remove'], adjSkipped: ['Dilewati', 'Skipped'], adjBack: ['balikin', 'put back'], adjAdd: ['Tambah tempat', 'Add a place'],
    adjAddT: ['Mau mampir *ke mana lagi?*', 'Where else *would you stop?*'], adjAddP: ['Tempat yang pernah gua datangi, diurutkan dari yang paling dekat sama rute hari ini. Dimasukin ke urutan yang paling sedikit muter.', "Places I've been, closest to this day's route first. Each one goes where it adds the least detour."], adjFrom: ['dari rute', 'from the route'], adjNone: ['Belum ada tempat lain yang bisa ditambah.', 'No other places to add yet.'],
    adjBud: ['Disesuaikan sama versi lu: bensin ngikutin jarak, tiket ngikutin tempat. Tetap perkiraan.', 'Adjusted to your version: fuel follows the distance, tickets follow the places. Still an estimate.'], adjMap: ['Versi lu: garisnya nunjukin urutan baru, bukan rute jalan.', 'Your version: the line shows the new order, not the road.'],
    qT: ['Lagi pengen *yang kayak apa?*', 'What are you *in the mood for?*'], qD: ['Waktu yang lu punya', 'Time you have'], qM: ['Suasana', 'Mood'], any: ['Bebas', 'Anything'], qGo: ['Cariin trip', 'Find a trip'], qNo: ['Belum ada yang pas banget. Ini yang paling dekat.', 'Nothing matches exactly yet. These come closest.'], close: ['Tutup', 'Close'], pv: ['Sebelumnya', 'Previous'], nx: ['Berikutnya', 'Next'], noT: ['Catatan trip pertama lagi disiapin.', 'The first trip notes are on their way.'], upd: ['Diperbarui', 'Updated'], err: ['Halaman belum bisa dimuat. Coba muat ulang sebentar lagi.', "The page couldn't load. Try again in a moment."], photo: ['Lihat foto', 'View photo'],
    todo: ['Yang dilakuin di sini', 'Things to do here'], seeAll: ['Lihat semua trip', 'See all trips'], prevT: ['Trip sebelumnya', 'Previous trip'], nextT: ['Trip berikutnya', 'Next trip'], ofN: ['dari', 'of'],
    aK: ['Semua trip', 'All trips'], aT: ['Semua trip, *pilih yang pas.*', 'Every trip, *sorted your way.*'], aP: ['Saring dari lamanya, suasananya, atau jenis trip-nya. Semua ada titik, jam, dan biayanya.', 'Filter by how long you have, the kind of place, or the type of trip. Each one has its stops, times and costs.'],
    fLen: ['Lama', 'Length'], f1: ['1 hari', '1 day'], f2: ['2 hari atau lebih', '2+ days'], fKind: ['Jenis', 'Type'], fDone: ['Sudah dijalani', 'Travelled'], fPack: ['Paket rute', 'Route packages'], fMood: ['Suasana', 'Mood'],
    sort: ['Urutkan', 'Sort'], sNew: ['Pilihan gua dulu', 'My picks first'], sShort: ['Paling singkat', 'Shortest'], sCheap: ['Biaya terendah', 'Lowest budget'], search: ['Cari tempat atau nama trip', 'Search a place or trip name'], nRes: ['trip', 'trip|trips'], clr: ['Hapus filter', 'Clear filters'], noRes: ['Belum ada trip yang cocok. Coba longgarin filternya.', 'No trip matches yet. Try loosening the filters.'], home: ['Beranda', 'Home'],
    ttl: ['Catatan trip Lombok: rute, jam, dan biaya asli', 'Lombok trip notes: real routes, times and costs'], ttlA: ['Semua trip di Lombok', 'All Lombok trips'],
    nfTtl: ['Trip tidak ditemukan', 'Trip not found'], pnfTtl: ['Halaman tidak ditemukan', 'Page not found'], pnfT: ['Halaman ini *nggak ada.*', "This page *isn't here.*"],
    pnfP: ['Mungkin alamatnya salah ketik. Semua trip yang ada bisa dilihat di sini.', 'The address may have a typo. Every trip that is up is listed here.'], goOut: ['Berangkat', 'Set off'], openT: ['Open trip', 'Open trip'], cfL: ['Sorotan footage', 'Footage highlights'], cfP: ['Foto sebelumnya', 'Previous photo'], cfN: ['Foto berikutnya', 'Next photo'], skip: ['Lewati ke konten', 'Skip to content'], goBack: ['Pulang', 'Heading back'],
    itin: ['Rute per jam', 'The route, hour by hour'], aRes: ['Hasil', 'Results'], nfT: ['Trip ini *nggak ketemu.*', "This trip *isn't here.*"], nfP: ['Mungkin link-nya salah ketik, atau trip-nya udah diturunin. Semua trip yang ada bisa dilihat di sini.', 'The link may have a typo, or the trip was taken down. Every trip that is up is listed here.'],
    allP: ['Lihat semua tempat', 'Show all places'], lbN: ['Penampil foto', 'Photo viewer'], ph: ['foto', 'photo'], days: ['Hari dalam trip ini', 'Days of this trip'], retry: ['Muat ulang', 'Reload'],
  };
  const en = () => lang === 'en' ? 1 : 0, t = k => W[k][en()], cnt = (n, k) => { const a = t(k).split('|'); return `${n} ${n === 1 ? a[0] : a[1] || a[0]}`; };
  const tx = o => o == null ? '' : typeof o === 'string' ? o : o[lang] || o.id || o.en || '';
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  const rp = n => 'Rp' + Math.round(n).toLocaleString('id-ID'), loc = () => en() ? 'en-GB' : 'id-ID';
  const MOOD = { waterfall: ['Air terjun', 'Waterfalls'], beach: ['Pantai & senja', 'Beaches & sunsets'], highland: ['Dataran tinggi', 'Highlands'], slow: ['Kopi & santai', 'Coffee & slow stays'] };
  const mood = m => MOOD[m] ? MOOD[m][en()] : m;
  // the title split into words for the intro (markup from rich() stays intact; the 11th word on starts together)
  const words = s => { let n = 0; return rich(s).replace(/(^|>)([^<]+)/g, (m, a, txt) => a + txt.split(/(\s+)/).map(w => w && !/^\s+$/.test(w) ? `<span class="w" style="--w:${Math.min(n++, 10)}"><span class="wi">${w}</span></span>` : w).join('')); };
  // one error screen for everything: no content, broken content, a bug while drawing
  const fail = e => { if (e) console.error(e); document.documentElement.lang = lang; root.innerHTML = `<main class="soon" id="main">${LOGO}<p role="alert">${t('err')}</p><a class="btn" href="${esc(location.pathname + location.search)}">${t('retry')}</a></main>`; };

  let C; try { const r = await fetch('isi/content.json', { cache: 'no-store' }); if (!r.ok) throw 0; C = await r.json(); if (!C || typeof C !== 'object') throw 0; } catch { fail(); return; }
  const D = C.data && typeof C.data === 'object' ? C.data : null, IMG = C.img || {};
  if (D?.ui && typeof D.ui === 'object') Object.entries(D.ui).forEach(([k_, v]) => { const k = k_.replace(/^_/, ''); if (W[k] && v && typeof v === 'object') W[k] = [String(v.id || v.en || W[k][0]), String(v.en || v.id || W[k][1])]; }); // labels you rewrote in the dashboard
  const langSw = () => `<div class="lang" role="group" aria-label="Bahasa / Language"><button data-l="id" aria-pressed="${!en()}">ID</button><button data-l="en" aria-pressed="${!!en()}">EN</button></div>`;
  const onLang = redraw => $$('[data-l]').forEach(b => b.onclick = () => { lang = b.dataset.l; store.set('ei_lang', lang); redraw(); });
  if (C.off || !D) { const soon = () => { document.documentElement.lang = lang; root.innerHTML = `<main class="soon" id="main">${LOGO}<h1>${rich(t('soonT'))}</h1><p>${t('soonP')}</p>${langSw()}</main>`; onLang(soon); }; return soon(); }

  // crop = the part of the photo you chose in the dashboard: x / y focus and zoom. 'full' = the whole photo (viewer), 'pos' = focus only (small thumbs)
  const CROP = D.crop || {}, cropSt = (m, how) => { const c = CROP[m]; if (!c || how === 'full') return ''; const x = +c.x, y = +c.y, z = +c.z || 1; return ` style="object-position:${x}% ${y}%;${how !== 'pos' && z > 1 ? `scale:${z};transform-origin:${x}% ${y}%` : ''}"${c.s ? ` data-crs="${esc(JSON.stringify(c.s))}"` : ''}${c.s || c.a ? ` data-crh="${how || ''}"` : ''}${c.a ? ` data-cra="${+c.a}" data-crz="${z}"` : ''}`; };
  const pic = (m, big, alt = '', lazy = true, how = '') => { const g = IMG[m]; if (!g) return ''; return `<img${cropSt(m, how)} src="isi/media/${big ? g.f : g.s}" ${big ? `srcset="isi/media/${g.s} ${g.sw || Math.round(g.w * 720 / Math.max(g.w, g.h))}w, isi/media/${g.f} ${g.w}w${g.hd ? `, isi/media/${g.hd} ${g.hw}w` : ''}" sizes="(max-width:860px) 100vw, ${big}"` : ''} ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} width="${g.w}" height="${g.h}" alt="${esc(alt)}">`; };
  // defensive defaults: one empty or missing field in content.json must never blank the page
  const trips = arr(D.trips).filter(x => typeof x === 'object' && x.slug).map(x => { const plan = arr(x.plan).filter(d => typeof d === 'object').map(d => ({ ...d, stops: arr(d.stops).filter(s => typeof s === 'object') }));
    const c = x.cost && typeof x.cost === 'object' ? x.cost : null, ppl = +c?.people || 1, tot = +c?.total || 0;
    return { ...x, slug: String(x.slug), places: arr(x.places).map(String), plan: plan.length ? plan : [{ stops: [] }], photos: arr(x.photos), mood: arr(x.mood), days: +x.days || 1,
      cost: c ? { ...c, people: ppl, total: tot, pp: +c.pp || Math.round(tot / ppl), items: arr(c.items).filter(i => typeof i === 'object').map(i => ({ ...i, amount: +i.amount || 0, pp: +i.pp || Math.round((+i.amount || 0) / ppl) })) } : null }; });
  const byId = Object.fromEntries(trips.map(x => [x.slug, x])), reel = arr(D.reel).filter(r => IMG[r.m]);
  const findT = s => s == null || s === '' ? null : byId[s] || trips.find(x => x.slug.toLowerCase() === String(s).toLowerCase()) || null; // slugs match without case, like the server
  // what a trip is: travelled (done), a route package for visitors (pack), or my own plan not travelled yet (plan; older files without pk too)
  const kd = x => x.kind !== 'plan' ? 'done' : x.pk === 'paket' ? 'pack' : 'plan';
  const hlT = trips.some(x => x.hl) ? trips.filter(x => x.hl) : (trips.some(x => kd(x) !== 'plan') ? trips.filter(x => kd(x) !== 'plan') : trips).slice(0, 3);
  const rcap = r => [r.name, tx(r.cat), r.v ? t('vid') : r.d ? t('drn') : ''].filter(Boolean).join(' · ');
  const badge = r => r.v ? `<span class="vb">${ic('vid')} ${t('vid')}</span>` : r.d ? `<span class="vb">${ic('drone')} ${t('drn')}</span>` : '';
  const hashTrip = () => (/^#trip\/([\w-]+)/.exec(location.hash) || [])[1] || (PAGE === 'trip' ? new URLSearchParams(location.search).get('t') : null);
  // an old link to a trip on the home page (#trip/slug) now opens the trip's own page
  if (PAGE === 'home' && /^#trip\/[\w-]+/.test(location.hash)) { location.replace(tHref(hashTrip())); return; }
  const want = hashTrip(), hit = findT(want);
  // an unknown slug on the trip page = "trip not found" (the server answers 404 too); no slug at all = the first trip
  const st = { mood: '', trip: hit?.slug || trips[0]?.slug, miss: NF || (PAGE === 'trip' && !!want && !hit), day: 0, per: 'grp', k2: '', k3: '', road: true, edit: false, allP: false };
  if (PAGE === 'trip' && hit && hit.slug !== want && !location.hash) history.replaceState({ t: hit.slug }, '', tHref(hit.slug));
  const saved = () => { try { return JSON.parse(store.get('ei_saved') || '[]').filter(s => byId[s]); } catch { return []; } };
  const dF = { day: 'numeric', month: 'long', year: 'numeric' }, dt = d => new Date(d + 'T00:00');
  const when = w => { try { return !w?.from ? '' : !w.to ? dt(w.from + '-01').toLocaleDateString(loc(), { month: 'long', year: 'numeric' }) : w.from === w.to ? dt(w.from).toLocaleDateString(loc(), dF) : new Intl.DateTimeFormat(loc(), dF).formatRange(dt(w.from), dt(w.to)); } catch { return ''; } };
  const lenT = x => x.half ? t('half') : cnt(x.days, 'day') + (x.days > 1 ? ' ' + cnt(x.days - 1, 'night') : '');
  const durT = n => { const h = Math.floor(n / 60), m = n % 60; return en() ? [h && h + ' h', m && m + ' min'].filter(Boolean).join(' ') : [h && h + ' jam', m && m + ' menit'].filter(Boolean).join(' '); };
  const tixT = k => k.amount ? `${rp(k.amount)} ${t(k.per === 'kendaraan' ? 'perK' : 'perO')}` : t('free');
  const tipT = a => arr(a).map(p => `<span>${ic('sun')}<span><b>${tx(p.act) ? esc(tx(p.act)) + ' ' : ''}${esc(p.from)}${p.to ? '–' + esc(p.to) : ''}</b>${tx(p.note) ? ' · ' + esc(tx(p.note)) : ''}</span></span>`).join('');
  const bkL = (on, x) => `${t(on ? 'unsave' : 'save')}: ${tx(x.title)}`;
  const bk = x => { const on = saved().includes(x.slug); return `<button class="bk" data-save="${x.slug}" aria-pressed="${on}" aria-label="${esc(bkL(on, x))}" title="${t(on ? 'unsave' : 'save')}">${ic('mark')}</button>`; };
  let no = 0; const kick = s => `<div class="kick">${PAGE === 'trip' ? '' : String(++no).padStart(2, '0') + ' / '}${esc(s)}</div>`; // numbered sections on the home page only

  // one link per card (the button-styled one); the photo links too for the mouse, but is not a second tab stop
  const cardT = (x, big) => `<article class="tc${big ? ' big' : ''}"><div class="tc-p"><a class="tc-pa" href="${tHref(x.slug)}" tabindex="-1" aria-hidden="true">${pic(x.cover, '55vw')}</a>${x.kind === 'plan' ? (kd(x) === 'pack' ? `<span class="tag idea">${ic('route')} ${t(x.when?.open ? 'openT' : 'pack')}</span>` : `<span class="tag idea plt">${ic('route')} ${t('plnT')}</span>`) : `<span class="tag">${ic('ok')} ${t('done')}</span>`}</div>
    <div class="tc-b"><div class="kick">${lenT(x)}${x.when ? ' · ' + when(x.when) : ''}</div><h3>${esc(tx(x.title))}</h3>${kd(x) === 'plan' ? `<p>${t('plCard')}</p>` : tx(x.sub) ? `<p>${esc(tx(x.sub))}</p>` : ''}<p class="pl">${esc(x.places.join(' · '))}</p>
      ${x.mood?.length ? `<div class="chips">${x.mood.map(m => `<span>${esc(mood(m))}</span>`).join('')}</div>` : ''}
      <div class="est"><div>${x.cost ? `<div class="kick">${t('est')} · ${cnt(x.cost.people, 'ppl')}</div><b>${rp(x.cost.total)}</b><small>${t(x.kind === 'plan' ? 'estP' : 'estN')}</small>` : `<small>${t('noEst')}</small>`}</div>${bk(x)}</div>
      <a class="btn" href="${tHref(x.slug)}" aria-label="${t('read')}: ${esc(tx(x.title))}">${t('read')} ${ic('arr')}</a></div></article>`;
  // bento: the first trip wide, the rest in thirds; empty cells are filled with real footage only when that is switched on (D.fill)
  const tileT = (r, i) => `<button class="tile" data-reel="${i}"><span class="sr">${t('photo')}:</span> ${pic(r.m, '33vw', '')}${badge(r)}<span class="cap"><b>${esc(r.name)}</b>${esc(tx(r.cat))}</span></button>`;
  const listT = () => { const a = hlT; if (!a.length) return `<div class="none">${t('noT')}</div>`;
    const used = a.length === 1 ? 12 : 8 + (a.length - 1) * 4, fill = D.fill ? (12 - used % 12) % 12 / 4 + (a.length === 1 ? 3 : 0) : 0, skip = CFN();
    return a.map((x, i) => cardT(x, i === 0)).join('') + reel.slice(skip, skip + fill).map((r, i) => tileT(r, i + skip)).join(''); };
  let ISPLAN = false, ISPACK = false; // the trip on screen is a plan: no stories, times are estimates
  const stopH = s => s.edge ? `<li><div class="tm">${esc(s.t || '')}</div><div class="st edge">${s.sp || !s.name || /^(rumah|home|kantor|office|work|tempat kerja)$/i.test(String(s.name).trim()) ? t(s.edge === 'end' ? 'goBack' : 'goOut') : `${t(s.edge)} <b>${esc(s.name)}</b>`}</div></li>`
    : `<li><div class="tm">${esc(s.t || '')}${s.t ? `<small>${ISPLAN || ISPACK ? t('estT') : 'WITA ±'}</small>` : ''}</div><div class="st"><div class="kick">${esc(tx(s.cat))}</div><h3>${esc(s.name)}</h3>${!ISPLAN && tx(s.note) ? `<p${ISPACK ? ' class="tip"' : ''}>${ISPACK ? `<b>${t('tipL')}:</b> ` : ''}${esc(tx(s.note))}</p>` : ''}
      ${s.tix || arr(s.tips).length || s.stay || arr(s.does).length ? `<div class="meta">${s.tix ? `<span>${ic('tick')} ${t('tix')} ${tixT(s.tix)}</span>` : ''}${tipT(s.tips)}${arr(s.does).length ? `<span>${ic('ok')} ${arr(s.does).map(k => t(k === 'stay' ? 'dStay' : 'dFood')).join(' · ')}</span>` : ''}${s.stay ? `<span>${ic('clock')} ${t('stayM').replace('{n}', durT(s.stay))}</span>` : ''}</div>` : ''}${actsH(s)}${IMG[s.img] ? `<button data-lb="${s.img}" aria-label="${t('photo')}: ${esc(s.name)}">${pic(s.img, '45vw', s.name)}</button>` : ''}</div></li>`;
  const actsH = s => arr(s.acts).length ? `<div class="todo"><b>${t('todo')}</b><ul>${arr(s.acts).map(a => `<li>${esc(tx(a))}</li>`).join('')}</ul></div>` : '';
  /* ===== a visitor's own version of a trip: skip stops or add places (kept on this device only, "ei_adj").
     Distance changes by the straight-line difference × 1.35, fuel with the distance, entrance tickets with the places; the times move along.
     Everything is an estimate and the original trip stays one click away. */
  const ADJ = (() => { try { return JSON.parse(store.get('ei_adj') || '{}') || {}; } catch { return {}; } })(), adjSave = () => store.set('ei_adj', JSON.stringify(ADJ));
  const adjOf = x => ADJ[x?.slug] || {}, adjOn = x => Object.values(adjOf(x)).some(d => d?.skip?.length || d?.add?.length);
  const kmB = (a, b) => { const r = v => v * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lon - a.lon), h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
  const ROADF = 1.35, KMH = 40, ll_ = s => s && !s.edge && s.lat != null;
  const m2t = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const t2m = s => { const g = /^(\d{1,2}):(\d{2})/.exec(s || ''); return g ? +g[1] * 60 + +g[2] : null; };
  const pool = () => { const seen = new Set(), out = []; [...arr(D.places), ...trips.flatMap(y => y.plan.flatMap(d => d.stops))].forEach(s => { if (!ll_(s) || seen.has(s.name)) return; seen.add(s.name); out.push(s); }); return out; };
  const legKm = a => { let k = 0; a = a.filter(ll_); for (let i = 1; i < a.length; i++) k += kmB(a[i - 1], a[i]) * ROADF; return k; };
  const tixAmt = (s, n) => s?.tix?.amount ? s.tix.amount * (s.tix.per === 'kendaraan' ? 1 : n) : 0;
  const isLbl = (i, re) => re.test(i?.label?.id || i?.label || '');
  function view(x) {
    if (!x || !adjOn(x)) return x;
    const A = adjOf(x), P = pool(), people = x.cost?.people || 1, gone = []; let dKm = 0, dTix = 0;
    const plan = x.plan.map((d, di) => { const a = A[di] || {}, skip = new Set(a.skip || []), orig = d.stops;
      const list = orig.filter(s => s.edge || !skip.has(s.name)).map(s => ({ ...s, _o: orig.indexOf(s) }));
      orig.forEach(s => { if (!s.edge && skip.has(s.name)) gone.push(s); });
      (a.add || []).forEach(nm => { const p = P.find(q => q.name === nm); if (!p || list.some(s => s.name === nm)) return;
        // the day keeps its first place (where it starts, often a sunrise): a new place goes somewhere after it
        const nE = list.map((s, i) => s.edge ? -1 : i).filter(i => i >= 0), e0 = list.findIndex(s => s.edge !== 'start'), lo = nE.length ? nE[0] + 1 : e0 < 0 ? list.length : e0, hi = nE.length ? nE[nE.length - 1] + 1 : lo;
        let best = hi, bc = Infinity; for (let j = lo; j <= hi; j++) { const pv = list.slice(0, j).reverse().find(ll_), nx = list.slice(j).find(ll_);
          const c = pv && nx ? kmB(pv, p) + kmB(p, nx) - kmB(pv, nx) : pv ? kmB(pv, p) : nx ? kmB(p, nx) : 0; if (c < bc - 1e-9) { bc = c; best = j; } }
        list.splice(best, 0, { ...p, stay: p.stay || 60, added: 1, _o: -1 }); });
      dKm += legKm(list) - legKm(orig);
      // times: a pair that was already next to each other keeps its own gap; a new pair gets the drive time of the distance
      if (orig.some(s => s.t)) { let dep = null;
        list.forEach((s, i) => { const o = s._o >= 0 ? orig[s._o] : null, oArr = t2m(o?.t);
          if (i === 0) { dep = (oArr ?? t2m(s.t) ?? 0) + (s.edge ? 0 : +s.stay || 0); return; }
          const pv = list[i - 1], po = pv._o >= 0 ? orig[pv._o] : null; let gap;
          if (o && po && s._o === pv._o + 1 && oArr != null && t2m(po.t) != null) gap = oArr - t2m(po.t) - (po.edge ? 0 : +po.stay || 0);
          else if (ll_(s) && ll_(pv)) gap = Math.round(kmB(pv, s) * ROADF / KMH * 60);
          else if (o && oArr != null) { const op = orig.slice(0, s._o).reverse().find(q => t2m(q.t) != null); gap = op ? oArr - t2m(op.t) - (op.edge ? 0 : +op.stay || 0) : 30; }
          else gap = 30;
          const arr = dep + Math.max(0, gap); s.t = m2t(arr); dep = arr + (s.edge ? 0 : +s.stay || 0); }); }
      return { ...d, stops: list.map(({ _o, ...s }) => s), road: null }; });
    // entrance tickets: places left out drop their ticket (or their own cost row), new places add theirs, once per place
    const keep = new Set(plan.flatMap(d => d.stops.filter(s => !s.edge).map(s => s.name)));
    const lost = [...new Set(gone.map(s => s.name))].filter(n => !keep.has(n)), had = new Set(x.plan.flatMap(d => d.stops.map(s => s.name)));
    let items = (x.cost?.items || []).map(i => ({ ...i }));
    lost.forEach(n => { const own = items.filter(i => i.loc === n); if (own.length) items = items.filter(i => i.loc !== n); else dTix -= tixAmt(gone.find(s => s.name === n), people); });
    [...keep].filter(n => !had.has(n)).forEach(n => { dTix += tixAmt(P.find(q => q.name === n), people); });
    const km = Math.max(0, (+x.km || 0) + dKm), fr = x.km > 0 ? km / x.km : 1;
    items.forEach(i => { if (isLbl(i, /bahan bakar|bbm|fuel|transport/i)) i.amount = Math.round(i.amount * fr / 1000) * 1000; });
    if (dTix) { const tk = items.find(i => !i.loc && isLbl(i, /tiket|ticket/i)); if (tk) tk.amount = Math.max(0, tk.amount + dTix); else if (dTix > 0) items.push({ label: { id: 'Tiket masuk', en: 'Entrance ticket' }, loc: '', amount: dTix }); }
    items = items.filter(i => i.amount > 0).map(i => ({ ...i, pp: Math.round(i.amount / people) }));
    const total = items.reduce((s, i) => s + i.amount, 0), vis = plan.flatMap(d => d.stops.filter(s => !s.edge));
    return { ...x, plan, km, nstop: new Set(vis.map(s => s.name)).size, places: [...new Set(vis.map(s => s.name))], adj: { gone: lost, dKm, base: x },
      cost: x.cost ? { ...x.cost, items, total, pp: Math.round(total / people) } : null };
  }
  // sel = where keyboard focus goes after the redraw (the control that replaced the one you pressed)
  const adjSet = (x, day, f, sel) => { const A = ADJ[x.slug] ||= {}, d = A[day] ||= { skip: [], add: [] }; d.skip ||= []; d.add ||= []; f(d); if (!d.skip.length && !d.add.length) delete A[day]; if (!Object.keys(A).length) delete ADJ[x.slug]; adjSave(); drawTrip(); refocus(sel, '#adjA', '#adjE'); };
  const refocus = (...sels) => { for (const s of sels) { const e = s && $(s); if (e) { e.focus({ preventScroll: true }); return; } } };
  const attr = (a, v) => `[${a}="${CSS.escape(String(v))}"]`;
  function adjAdd(x, day) {
    const v = view(x), here = v.plan[day].stops.filter(ll_), inT = new Set(v.plan[day].stops.map(s => s.name));
    const near = p => here.length ? Math.min(...here.map(s => kmB(s, p))) * ROADF : null;
    const list = pool().filter(p => !inT.has(p.name)).map(p => ({ p, k: near(p) })).sort((a, b) => (a.k ?? 1e9) - (b.k ?? 1e9)).slice(0, 24);
    const d = dlg(box(t('adjAdd'), `<h2>${rich(t('adjAddT'))}</h2><p>${t('adjAddP')}</p><div class="adl">${list.map(({ p, k }, i) => `<button class="adi" data-ai="${i}">${IMG[p.img] ? pic(p.img, '', '', true, 'pos') : '<span class="noimg"></span>'}<span><b>${esc(p.name)}</b><small>${esc(tx(p.cat))}${k != null ? ` · ± ${Math.round(k)} km ${t('adjFrom')}` : ''}${p.tix ? ` · ${t('tix')} ${tixT(p.tix)}` : ''}</small></span>${ic('right')}</button>`).join('') || `<p>${t('adjNone')}</p>`}</div>`));
    $$('[data-ai]', d).forEach(b => b.onclick = () => { const p = list[+b.dataset.ai].p; d.dataset.keep = 1; d.close(); adjSet(x, day, a => { a.skip = a.skip.filter(n => n !== p.name); if (!a.add.includes(p.name)) a.add.push(p.name); }, attr('data-unadd', p.name)); });
  }
  // edit controls on a stop, the bar above the timeline and the list of skipped places under it
  const stopE = s => { const h = stopH(s); if (s.edge || (!st.edit && !s.added)) return h;
    const c = `<div class="adc">${s.added ? `<span class="adt">${ic('ok')} ${t('adjMineT')}</span>` : ''}${st.edit ? s.added ? `<button class="adb" data-unadd="${esc(s.name)}">${ic('x')} ${t('adjDel')}</button>` : `<button class="adb" data-skip="${esc(s.name)}">${ic('x')} ${t('adjSkip')}</button>` : ''}</div>`;
    return h.replace('<div class="st">', `<div class="st${s.added ? ' added' : ''}">${c}`); };
  const adjBar = (x0, x) => { const on = adjOn(x0), d = x.cost && x0.cost ? x.cost.total - x0.cost.total : 0;
    return `<div class="adj ${on ? 'on' : ''}"><div class="adj-b"><button class="adbtn ${st.edit ? 'act' : ''}" id="adjE" aria-pressed="${st.edit}">${ic('route')} ${t(st.edit ? 'adjDone' : 'adjBtn')}</button>${on ? `<button class="tlink" id="adjR">${t('adjReset')}</button>` : ''}</div>
      ${st.edit && !on ? `<p class="fine">${t('adjHelp')}</p>` : ''}${on ? `<p class="adj-s"><b>${t('adjMine')}</b> ${cnt(x.nstop, 'stop')} · ± ${Math.round(x.km)} km${x.cost ? ` · ${rp(x.cost.total)}${d ? ` <span class="${d < 0 ? 'dn' : 'up'}">(${d < 0 ? '−' : '+'}${rp(Math.abs(d))})</span>` : ''}` : ''}</p>` : ''}</div>`; };
  const adjFoot = (x0, x) => { const gone = (adjOf(x0)[st.day]?.skip || []);
    return `<div class="adf">${gone.length ? `<p class="fine"><b>${t('adjSkipped')}:</b> ${gone.map(n => `<button class="adu" data-unskip="${esc(n)}">${esc(n)} · ${t('adjBack')}</button>`).join(' ')}</p>` : ''}<button class="adbtn" id="adjA">+ ${t('adjAdd')}</button></div>`; };
  function tripH() {
    const x0 = byId[st.trip], x = view(x0), on = adjOn(x0); st.day = Math.min(st.day, x.plan.length - 1); ISPLAN = kd(x) === 'plan'; ISPACK = kd(x) === 'pack';
    const all = x.plan.flatMap(y => y.stops), pins = all.filter(s => s.lat != null), shots = x.photos.filter(m => IMG[m]);
    const ti = trips.indexOf(x0), nT = trips.length, pv = trips[(ti - 1 + nT) % nT], nx = trips[(ti + 1) % nT], multi = x.plan.length > 1;
    return `<div class="wrap"><div class="rg"><div class="rl">${ISPLAN ? `<div class="kick plk">${ic('route')} ${t('plK')}</div>` : ISPACK ? `<div class="kick plk pk">${ic('route')} ${t('pkK')}</div>` : st.k2}<h1 id="trip-h" tabindex="-1">${rich(tx(x.title))}</h1>${ISPLAN ? `<p class="pln">${t('plLead')}</p>` : tx(x.sub) ? `<p>${esc(tx(x.sub))}</p>` : ''}${ISPACK ? `<p class="pln pk">${t('pkNote')}</p>` : ''}
      ${nT > 1 ? `<nav class="tnav" aria-label="${t('pickT')}"><a class="tnb" data-step="-1" href="${tHref(pv.slug)}" aria-label="${esc(`${t('prevT')}: ${tx(pv.title)}`)}" title="${t('prevT')}">${ic('left')}</a><span>${ti + 1} ${t('ofN')} ${nT}</span><a class="tnb" data-step="1" href="${tHref(nx.slug)}" aria-label="${esc(`${t('nextT')}: ${tx(nx.title)}`)}" title="${t('nextT')}">${ic('right')}</a><a class="tlink" href="trips">${t('allT')} ${ic('right')}</a></nav>` : ''}
      <ul class="facts"><li>${ic('clock')} ${lenT(x)} · ${cnt(x.nstop, 'stop')}</li>${x.when ? `<li>${ic('cal')} ${when(x.when)}</li>` : ''}${x.km ? `<li>${ic('route')} ± ${Math.round(x.km)} km</li>` : ''}</ul>${adjBar(x0, x)}
      ${pins.length ? `<div class="map" id="map">${!on && x.plan.some(y => y.road) ? `<label class="mopt"><input type="checkbox" id="mroad" ${st.road ? 'checked' : ''}> ${t('mapRd')}</label>` : ''}</div><p class="fine" id="mapn" style="margin-top:8px">${t('mapN')}</p>` : ''}</div>
      <div><h2 class="sr">${t('itin')}</h2>${multi ? `<div class="tabs" role="tablist" aria-label="${t('days')}">${x.plan.map((y, i) => `<button role="tab" id="dt${i}" aria-controls="dpan" data-day="${i}" aria-selected="${i === st.day}" tabindex="${i === st.day ? 0 : -1}"><b>${t('dayN')} ${i + 1}</b><small>${esc([...new Set(y.stops.filter(s => !s.edge).map(s => s.name))].slice(0, 2).join(', '))}</small></button>`).join('')}</div>` : ''}
        <div id="dpan" class="dpan"${multi ? ` role="tabpanel" aria-labelledby="dt${st.day}" tabindex="0"` : ''}><ol class="tl ${all.some(s => s.t) ? '' : 'notime'}${ISPLAN ? ' pl' : ''}">${x.plan[st.day].stops.map(stopE).join('')}</ol>${st.edit ? adjFoot(x0, x) : ''}</div></div></div>
      ${shots.length ? `<div class="gal">${shots.map((m, i) => `<button data-lb="${m}" aria-label="${esc(`${t('photo')}: ${tx(x.title)}, ${t('ph')} ${i + 1}`)}">${pic(m, '')}</button>`).join('')}</div>` : ''}</div>`;
  }
  function budgetH() {
    const x = view(byId[st.trip]), c = x?.cost; if (!c) return ''; const one = st.per === 'one' && c.people > 1, v = i => one ? i.pp : i.amount, tot = one ? c.pp : c.total;
    return `<div class="wrap bg"><div>${st.k3}<h2>${rich(t('bT'))}</h2><p>${t(x.kind === 'plan' ? 'bPp' : 'bP')}</p>${x.adj ? `<p class="adn">${ic('route')} ${t('adjBud')}</p>` : ''}<hr><div class="kick">${t('est')} · ${cnt(one ? 1 : c.people, 'ppl')}</div><p class="big">${rp(tot)}</p><p class="fine">${t(x.kind === 'plan' ? 'bFp' : 'bF')}</p></div>
      <div class="bt"><div class="bt-h"><h3>${esc(tx(x.title))}</h3>${c.people > 1 ? `<div class="sg" role="group"><button data-per="grp" aria-pressed="${!one}">${t('grp')}</button><button data-per="one" aria-pressed="${one}">${t('one')}</button></div>` : ''}</div>
      <dl>${c.items.map(i => `<div><dt>${esc(tx(i.label))}${i.loc ? `<small>${esc(i.loc)}</small>` : ''}</dt><dd>${rp(v(i))}</dd></div>`).join('')}<div class="tot"><dt>${t('tot')}</dt><dd>${rp(tot)}</dd></div></dl></div></div>`;
  }
  // map library only when a trip has a map
  let map = null, libP = null, mapRO = null;
  const lib = () => libP ||= new Promise((ok, fail) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'vendor/leaflet/leaflet.css'; document.head.append(c); const s = document.createElement('script'); s.src = 'vendor/leaflet/leaflet.js'; s.onload = ok; s.onerror = fail; document.head.append(s); });
  async function drawMap() {
    map?.remove(); map = null; const el = $('#map'), x = view(byId[st.trip]); if (!el) return;
    const cb = $('#mroad'); if (cb) { cb.onchange = () => { st.road = cb.checked; drawMap(); }; }
    try { await lib(); } catch { el.textContent = t('mapOff'); return; } if (el !== $('#map') || map) return;
    map = L.map(el, { scrollWheelZoom: false, fadeAnimation: false });
    // the base map comes live from OpenStreetMap: a tile that fails is asked once more; if most still fail, a short note with a retry button shows over the map
    const tl = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: '&copy; OpenStreetMap' }).addTo(map); let bad = 0, good = 0;
    tl.on('tileerror', ev => { const im = ev.tile; if (!im.dataset.re) { im.dataset.re = 1; setTimeout(() => { im.src = ev.tile.src.split('#')[0] + '#r'; }, 1200); return; } bad++; if (bad > good && !$('.moff', el)) { const n = document.createElement('div'); n.className = 'moff'; n.innerHTML = `<p>${t('tileOff')}</p><button type="button" class="btn sm">${t('tileRe')}</button>`; n.querySelector('button').onclick = () => { n.remove(); bad = good = 0; tl.redraw(); }; el.append(n); } });
    tl.on('tileload', () => { good++; });
    // the box can still be settling (page change, fonts, the reveal) when the map is made: measure again whenever it changes size, so the right tiles are asked for
    mapRO?.disconnect(); mapRO = new ResizeObserver(() => map?.invalidateSize()); mapRO.observe(el); if (cb) L.DomEvent.disableClickPropagation(cb.parentElement);
    const here = x.plan[st.day].stops.filter(s => !s.edge), pts = here.map((s, i) => ({ ...s, no: i + 1 })).filter(s => s.lat != null), use = pts.length ? pts : x.plan.flatMap(y => y.stops).filter(s => s.lat != null);
    // the real road route when it was saved with the trip (and switched on), else the order line
    const road = st.road && x.plan[st.day].road, n = $('#mapn'); if (n) n.textContent = x.adj ? t('adjMap') : t(road ? 'mapR' : 'mapN');
    const ll = a => a.map(s => [s.lat, s.lon]); map.fitBounds(L.latLngBounds(road ? [...ll(use), ...road.flat()] : ll(use)), { padding: [36, 36], maxZoom: 13 });
    if (road) road.forEach(seg => L.polyline(seg, { color: '#15313B', weight: 5, opacity: .8 }).addTo(map)); else if (pts.length > 1) L.polyline(ll(pts), { color: '#15313B', weight: 3, opacity: .7, dashArray: '6 7' }).addTo(map);
    const done = new Set(); pts.forEach(s => { const k = s.lat + ',' + s.lon; if (done.has(k)) return; done.add(k); L.marker([s.lat, s.lon], { icon: L.divIcon({ className: '', html: `<div class="pin">${s.no}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }), title: s.name, alt: s.name }).bindTooltip(esc(s.name)).addTo(map); });
  }
  const drawBudget = () => { const b = $('#budget'); if (b) { b.innerHTML = budgetH(); b.hidden = !b.innerHTML; } };
  // anim = the trip or day really changed: the timeline draws itself in. Edits, language and the per-person switch redraw quietly
  const drawTrip = anim => { const el = $('#trip'); if (!el) return; try { el.innerHTML = tripH(); drawBudget(); wire(); if (anim) lineIn(el); drawMap(); setTitle(); } catch (e) { fail(e); } };
  const setTitle = () => { const b = D.brand || 'EXPLORE-IN', y = byId[st.trip];
    document.title = `${PAGE === 'trips' ? t('ttlA') : PAGE === 'trip' ? (st.miss ? t(NF ? 'pnfTtl' : 'nfTtl') : y ? tx(y.title).replace(/\*/g, '') : t('ttl')) : t('ttl')} · ${b}`; }; // "<Page> · EXPLORE-IN", same as the server
  const go = id => document.getElementById(id)?.scrollIntoView();
  // view transition (crossfade + slide in the direction you went) when the browser has them and motion is welcome
  let drawn = false, quiet = false;
  const vt = (fn, kind = 'fade') => { if (!document.startViewTransition || still() || !drawn) { fn(); return; }
    const h = document.documentElement; h.dataset.vt = kind; const v = document.startViewTransition(() => { try { fn(); } catch (e) { fail(e); } });
    v.finished.catch(() => { }).finally(() => { if (h.dataset.vt === kind) delete h.dataset.vt; }); };
  // a trip has its own page: from anywhere else, go there; on that page, swap the trip in place and add a history entry (Back returns to it)
  const openTrip = (s, push = true, dir = 0, focusSel = '#trip-h') => { const y = findT(s); if (!y) return; if (PAGE !== 'trip') { location.href = tHref(y.slug); return; }
    if (y.slug === st.trip) { refocus(focusSel); return; }
    if (push) history.pushState({ t: y.slug }, '', tHref(y.slug));
    vt(() => { st.trip = y.slug; st.day = 0; st.edit = false; drawTrip(true); scrollTo({ top: 0, behavior: 'instant' }); refocus(focusSel, '#trip-h'); }, dir < 0 ? 'prev' : dir > 0 ? 'next' : 'fade'); };
  // on the trip page, links to other trips swap in place (a plain click only: new tab, copy link etc. keep working)
  document.addEventListener('click', e => { if (PAGE !== 'trip' || st.miss || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href^="trip?t="]'); if (!a) return; let s; try { s = new URL(a.href).searchParams.get('t'); } catch { return; }
    if (!findT(s)) return; e.preventDefault(); const dir = +a.dataset.step || 0; openTrip(s, true, dir, dir ? `[data-step="${dir}"]` : '#trip-h'); });
  addEventListener('popstate', () => { if (PAGE !== 'trip' || st.miss) return; const s = new URLSearchParams(location.search).get('t'), y = s ? findT(s) : trips[0];
    if (!y) { location.reload(); return; } if (y.slug !== st.trip) openTrip(y.slug, false); });

  // dialogs: named by their heading, open with a rise, close with a short fade (.out), focus goes back to what opened them
  let dn = 0;
  const shut = d => { if (!d.open || d.classList.contains('out')) return; const ms = motionMs(220); if (!ms) { d.close(); return; } d.classList.add('out'); setTimeout(() => d.close(), ms); };
  function dlg(html, cls = '', label = '') { const d = document.createElement('dialog'), back = document.activeElement; d.className = cls; d.innerHTML = html;
    const h = $('h2', d); if (h) { h.id = 'dlg' + (++dn); d.setAttribute('aria-labelledby', h.id); } else if (label) d.setAttribute('aria-label', label);
    document.body.append(d); d.onclose = () => { d.remove(); if (!d.dataset.keep && back?.isConnected) back.focus({ preventScroll: true }); };
    d.addEventListener('cancel', e => { if (motionMs(1)) { e.preventDefault(); shut(d); } });
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) shut(d); }); d.showModal(); return d; }
  const box = (k, h) => `<div class="dh"><span class="kick">${k}</span><button data-x aria-label="${t('close')}">${ic('x')}</button></div><div class="db">${h}</div>`;
  const rowT = (x, extra = '') => `<div class="sl">${pic(x.cover, '', '', true, 'pos')}<a class="o" href="${tHref(x.slug)}">${esc(tx(x.title))}</a>${extra}</div>`;
  const onRows = d => $$('a.o', d).forEach(a => a.onclick = e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; d.dataset.keep = 1; d.close(); });
  // full-screen photos: of the open trip (m = photo id) or of the footage wall (list = [{m, cap}]). The frame stays, only the photo swaps (from the side you went)
  function light(m, list) {
    let a = list; const x = byId[st.trip];
    if (!a) { const seen = new Set(); a = []; x.plan.forEach(d => d.stops.forEach(s => { if (IMG[s.img] && !seen.has(s.img)) { seen.add(s.img); a.push({ m: s.img, cap: s.name || '' }); } }));
      x.photos.forEach((y, n) => { if (IMG[y] && !seen.has(y)) { seen.add(y); a.push({ m: y, cap: '', alt: `${tx(x.title)}, ${t('ph')} ${n + 1}` }); } }); }
    if (!a.length) return; let i = Math.max(0, list ? m : a.findIndex(y => y.m === m)), x0 = null;
    const d = dlg(`<div class="lb-st"></div><button class="x" data-x aria-label="${t('close')}">${ic('x')}</button>${a.length > 1 ? `<button class="a" aria-label="${t('pv')}">${ic('left')}</button><button class="z" aria-label="${t('nx')}">${ic('right')}</button>` : ''}<p class="lb-c" aria-live="polite" aria-atomic="true"></p>`, 'lb', t('lbN'));
    const stg = $('.lb-st', d), capE = $('.lb-c', d);
    const draw = k => { const y = a[i]; stg.className = 'lb-st' + (k ? k > 0 ? ' swap-next' : ' swap-prev' : ''); stg.innerHTML = pic(y.m, '100vw', y.alt || y.cap || `${t('ph')} ${i + 1}`, false, 'full');
      capE.innerHTML = `${y.cap ? `<b>${esc(y.cap)}</b> · ` : ''}${i + 1} / ${a.length}`; };
    const mv = k => { i = (i + k + a.length) % a.length; draw(k); };
    if (a.length > 1) { $('.a', d).onclick = () => mv(-1); $('.z', d).onclick = () => mv(1); }
    d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mv(-1); if (e.key === 'ArrowRight') mv(1); });
    d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); d.addEventListener('touchend', e => { const k = e.changedTouches[0].clientX - x0; if (Math.abs(k) > 50) mv(k > 0 ? -1 : 1); }); draw(0);
  }
  function savedBox() {
    const d = dlg(box(t('saved'), `<h2>${rich(t('svT'))}</h2><div class="svl"></div>`)), L = $('.svl', d);
    const draw = () => { const a = saved(); L.innerHTML = a.map(s => rowT(byId[s], `<button class="bk" data-r="${s}" aria-label="${esc(bkL(true, byId[s]))}">${ic('x')}</button>`)).join('') || `<p>${t('svE')}</p>`; onRows(d);
      $$('[data-r]', d).forEach((b, k) => b.onclick = e => { e.stopPropagation(); toggle(b.dataset.r); draw(); const r = $$('[data-r]', d); (r[Math.min(k, r.length - 1)] || $('[data-x]', d)).focus(); }); }; draw();
  }
  function quiz() {
    const ms = [...new Set(trips.flatMap(x => x.mood || []))], len = x => x.half ? 0 : x.days, ds = [...new Set(trips.map(len))].sort((a, b) => a - b), opt = `<option value="">${t('any')}</option>`;
    const d = dlg(box(t('help'), `<h2>${rich(t('qT'))}</h2><label class="lab" for="qd">${t('qD')}</label><select id="qd">${opt}${ds.map(x => `<option value="${x}">${x ? cnt(x, 'day') : t('half')}</option>`).join('')}</select><label class="lab" for="qm">${t('qM')}</label><select id="qm">${opt}${ms.map(m => `<option value="${m}">${esc(mood(m))}</option>`).join('')}</select><button class="btn" id="qg">${t('qGo')} ${ic('right')}</button><div id="qr" aria-live="polite"></div>`));
    $('#qg', d).onclick = () => { const q = $('#qd', d).value, m = $('#qm', d).value, sc = x => (q === '' || len(x) === +q ? 2 : 0) + (!m || x.mood?.includes(m) ? 3 : 0), best = Math.max(...trips.map(sc));
      $('#qr', d).innerHTML = `${best < 5 ? `<p style="margin-top:20px">${t('qNo')}</p>` : ''}<div style="margin-top:18px">${trips.filter(x => sc(x) === best).slice(0, 3).map(x => rowT(x)).join('')}</div>`; onRows(d); };
  }
  function toggle(s) {
    const a = saved(); store.set('ei_saved', JSON.stringify(a.includes(s) ? a.filter(x => x !== s) : [...a, s])); const on = saved();
    $$('[data-save]').forEach(b => { const k = on.includes(b.dataset.save); b.setAttribute('aria-pressed', k); b.title = t(k ? 'unsave' : 'save'); b.setAttribute('aria-label', bkL(k, byId[b.dataset.save])); }); const c = $('#svn'); c.hidden = !on.length; c.textContent = on.length;
  }
  // bookmark: a small settle (no overshoot) as the answer to the press
  const pop = b => { if (still()) return; b.classList.remove('pop'); requestAnimationFrame(() => { b.classList.add('pop'); b.addEventListener('animationend', () => b.classList.remove('pop'), { once: true }); }); };
  // day tabs (WAI-ARIA tabs): arrows, Home and End move between days; the panel slides in the direction you went
  const setDay = d => { if (d === st.day) { refocus(`#dt${d}`); return; } const dir = d > st.day ? 'day-next' : 'day-prev'; vt(() => { st.day = d; drawTrip(true); refocus(`#dt${d}`); }, dir); };
  function wire() {
    $$('[data-open]').forEach(b => b.onclick = () => openTrip(b.dataset.open)); $$('[data-save]').forEach(b => b.onclick = () => { toggle(b.dataset.save); pop(b); }); $$('[data-lb]').forEach(b => b.onclick = () => light(b.dataset.lb));
    $$('[data-reel]').forEach(b => b.onclick = () => light(+b.dataset.reel, reel.map(r => ({ m: r.m, cap: rcap(r) })))); cfInit();
    const tabs = $$('[role=tab][data-day]');
    tabs.forEach(b => { b.onclick = () => setDay(+b.dataset.day); b.onkeydown = e => { const n = tabs.length, i = +b.dataset.day, k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key]; if (k == null) return; e.preventDefault(); setDay((k + n) % n); }; });
    $$('[data-per]').forEach(b => b.onclick = () => { st.per = b.dataset.per; drawBudget(); wire(); $(`[data-per="${st.per}"]`).focus({ preventScroll: true }); });
    const xa = byId[st.trip]; if ($('#adjE')) $('#adjE').onclick = () => { st.edit = !st.edit; drawTrip(); refocus('#adjE'); };
    if ($('#adjR')) $('#adjR').onclick = () => { delete ADJ[xa.slug]; adjSave(); drawTrip(); refocus('#adjE'); };
    if ($('#adjA')) $('#adjA').onclick = () => adjAdd(xa, st.day);
    $$('[data-skip]').forEach(b => b.onclick = () => { const n = b.dataset.skip; adjSet(xa, st.day, a => { if (!a.skip.includes(n)) a.skip.push(n); }, attr('data-unskip', n)); });
    $$('[data-unskip]').forEach(b => b.onclick = () => { const n = b.dataset.unskip; adjSet(xa, st.day, a => { a.skip = a.skip.filter(v => v !== n); }, attr('data-skip', n)); });
    $$('[data-unadd]').forEach(b => b.onclick = () => { const n = b.dataset.unadd; adjSet(xa, st.day, a => { a.add = a.add.filter(v => v !== n); }, '#adjA'); });
    $$('[data-m]').forEach(b => b.onclick = () => { st.mood = b.dataset.m; $$('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#tlist').innerHTML = listT(); wire(); });
  }
  // the footage wall: a bento of 1 large + 4 small, repeated (the large one swaps sides). Shown in fives so the edges stay straight
  let nReel = 10;
  const CFN = () => reel.length >= 8 ? 7 : 1; // the first 7 open the section as a coverflow; with a short reel the single photo stays
  const reelN = () => { const a = reel.length - CFN(), n = Math.min(nReel, a); return n >= 5 ? n - n % 5 : n; };
  const cfH = () => { const L = reel.slice(0, CFN()), N = L.length;
    return `<div class="fg-p cf" id="cf" role="group" aria-roledescription="carousel" aria-label="${t('cfL')}"><div class="cf-bg" aria-hidden="true"><i></i><i></i></div>
      <div class="cf-st">${L.map((r, i) => `<button class="cf-c" data-cfi="${i}" tabindex="-1"><span class="sr">${t('photo')}: ${esc(r.name)}</span>${pic(r.m, '34vw', '')}${badge(r)}</button>`).join('')}</div>
      <div class="cf-ttl" aria-live="polite"><span class="cf-k"></span><b></b></div>
      <button class="cf-a cf-pv" aria-label="${t('cfP')}">${ic('left')}</button><button class="cf-a cf-nx" aria-label="${t('cfN')}">${ic('right')}</button>
      <div class="cf-bar">${L.map((r, i) => `<button class="cf-d" data-cfd="${i}" aria-label="${i + 1} / ${N}: ${esc(r.name)}"><i></i></button>`).join('')}</div></div>`; };
  // coverflow (after the reference the user picked): the photo in the middle is the one shown, the others bend away in 3D; the blurred backdrop
  // and the big title cross-fade, the bar fills while it waits. Moves on by itself every 5.2 s, only while on screen, never on hover / focus or
  // with reduced motion. While it moves by itself the title is not announced (aria-live off), when you move it, it is
  const CF_MS = 5200; let cfT = null, cfIo = null;
  const cfInit = () => { clearTimeout(cfT); cfIo?.disconnect(); const el = $('#cf'); if (!el) return;
    const cs = $$('.cf-c', el), ds = $$('.cf-d', el), n = cs.length, bg = $$('.cf-bg i', el), ttl = $('.cf-ttl', el); let a = 0, b = 0, hold = false, seen = false, drag = false, x0 = null;
    el.style.setProperty('--cfms', CF_MS + 'ms');
    const src = i => { const g = IMG[reel[i].m]; return g ? `url("isi/media/${g.s}")` : 'none'; };
    const refill = () => { const i = ds[a]?.firstChild; if (!i) return; i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; };
    const restart = () => { clearTimeout(cfT); const run = !still() && !hold && seen; el.classList.toggle('run', run); ttl.setAttribute('aria-live', run ? 'off' : 'polite'); if (!run) return;
      refill(); cfT = setTimeout(() => { if (document.hidden) { restart(); return; } go(a + 1); restart(); }, CF_MS); };
    const go = (k, user) => { a = (k + n) % n;
      cs.forEach((c, i) => { let o = i - a; if (o > n / 2) o -= n; if (o < -n / 2) o += n; c.style.setProperty('--o', o); c.style.setProperty('--ao', Math.abs(o)); c.classList.toggle('on', !o); c.tabIndex = o ? -1 : 0; c.setAttribute('aria-hidden', o ? 'true' : 'false'); });
      ds.forEach((d, i) => { d.classList.toggle('on', i === a); d.classList.toggle('past', i < a); if (i === a) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      b ^= 1; bg[b].style.backgroundImage = src(a); bg[b].classList.add('on'); bg[b ^ 1].classList.remove('on');
      const put = () => { $('b', ttl).textContent = reel[a].name; $('.cf-k', ttl).textContent = [tx(reel[a].cat), String(a + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0')].filter(Boolean).join(' · '); ttl.classList.remove('sw'); };
      if (user === 0 || still()) put(); else { ttl.classList.add('sw'); setTimeout(put, 260); }
      if (user) restart(); };
    cs.forEach((c, i) => c.onclick = () => { if (drag) { drag = false; return; } i === a ? light(i, reel.map(r => ({ m: r.m, cap: rcap(r) }))) : go(i, 1); });
    ds.forEach((d, i) => d.onclick = () => go(i, 1));
    $('.cf-pv', el).onclick = () => go(a - 1, 1); $('.cf-nx', el).onclick = () => go(a + 1, 1);
    el.onkeydown = e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); go(a + (e.key === 'ArrowRight' ? 1 : -1), 1); if (e.target.matches('.cf-c')) cs[a].focus({ preventScroll: true }); else if (e.target.matches('.cf-d')) ds[a].focus({ preventScroll: true }); };
    const pause = v => { hold = v; restart(); };
    el.onpointerenter = e => { if (e.pointerType === 'mouse') pause(true); }; el.onpointerleave = e => { if (e.pointerType === 'mouse') pause(false); };
    el.addEventListener('focusin', () => pause(true)); el.addEventListener('focusout', e => { if (!el.contains(e.relatedTarget)) pause(false); });
    el.onpointerdown = e => { x0 = e.clientX; drag = false; }; el.onpointerup = e => { if (x0 != null && Math.abs(e.clientX - x0) > 40) { drag = true; go(a + (e.clientX < x0 ? 1 : -1), 1); setTimeout(() => { drag = false; }, 0); } x0 = null; };
    go(0, 0);
    if ('IntersectionObserver' in window) { cfIo = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; restart(); }, { threshold: .4 }); cfIo.observe(el); } else { seen = true; restart(); } };
  const reelH = () => { const S_ = D.stats || {}, f = reel[0], n = (v, k) => +v ? `<div>${ic(k[0])}<span><b data-n="${+v}">${Number(v).toLocaleString(loc())}</b><small>${t(k[1])}</small></span></div>` : '';
    const stats = `<div class="stats">${n(S_.ph, ['cam', 'stPh'])}${n(S_.vh, ['vid', 'stVid'])}${n(S_.pl, ['pin', 'stPl'])}${n(S_.dd, ['drone', 'stDr'])}</div>`;
    const head = CFN() > 1 ? `<div class="wrap"><div class="fg-t fg-h"><div>${st.kF}<h2>${rich(t('fT'))}</h2><p>${t('fP')}</p></div>${stats}</div></div>${cfH()}<div class="wrap">` // the big stage: header row, then the coverflow across the band
      : `<div class="wrap"><div class="fg"><div class="fg-t">${st.kF}<h2>${rich(t('fT'))}</h2><p>${t('fP')}</p>${stats}</div>
      <button class="fg-p" data-reel="0"><span class="sr">${t('photo')}:</span> ${pic(f.m, '55vw', '')}${badge(f)}<span class="cap"><b>${esc(f.name)}</b>${esc(tx(f.cat))}</span></button></div>`;
    return `${head}
      ${reel.length > CFN() ? `<div class="reel">${reel.slice(CFN(), CFN() + reelN()).map((r, i) => tileT(r, i + CFN())).join('')}</div>${reel.length - CFN() - reelN() >= 5 ? `<div class="more"><button class="btn light" id="rmore">${t('more')} ${ic('right')}</button></div>` : ''}` : ''}</div>`; };
  // more = "Show more": the new tiles come in staggered and keyboard focus moves to the first of them
  const drawReel = more => { const el = $('#footage'); if (!el) return; const old = $$('.reel .tile', el).length; el.innerHTML = reelH(); wire();
    if (more) { const nw = $$('.reel .tile', el).slice(old); stag(nw); nw[0]?.focus({ preventScroll: true }); }
    const b = $('#rmore'); if (b) b.onclick = () => { nReel += 10; drawReel(true); }; };
  // new items of one batch: staggered rise (first 12, 40ms apart; the rest appear at once)
  const stag = els => { if (still()) return; els.slice(0, 12).forEach((e, i) => { e.classList.add('t-in'); e.style.setProperty('--i', i); e.addEventListener('animationend', () => e.classList.remove('t-in'), { once: true }); }); };
  // header turns solid once you leave the hero
  const solid = () => document.body.classList.toggle('solid', PAGE !== 'home' || scrollY > 40 || innerWidth <= 1180 && $('#nav')?.classList.contains('open'));
  addEventListener('scroll', solid, { passive: true });
  // reveal per element, once per visit (a language switch redraws without it). Items entering together are staggered
  const RV = '.sh, .tgrid > *, .cards > *, .fg-t, .fg-p, .reel > .tile, .story, .fq > div:first-child, .fq details, .bg > *, .end, .afl, .strip span';
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { let k = 0; es.forEach(e => { if (!e.isIntersecting) return; const el = e.target;
    el.style.setProperty('--d', Math.min(k++, 11) * 40 + 'ms'); el.classList.add('in'); io.unobserve(el); if (el.matches('.fg-t')) tick(el); }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  const reveal = scope => { if (!io || still()) return; $$(RV, scope).forEach(el => { if (el.hidden || el.closest('.hero')) return; el.classList.add('rv'); io.observe(el); }); };
  // the numbers in the footage band count up once, when they first come into view. JS on purpose: CSS cannot count text.
  let ticked = false;
  const tick = el => { if (ticked || still()) return; ticked = true; const bs = $$('.stats b[data-n]', el), t0 = performance.now(), T = 1100;
    const f = now => { const p = Math.min(1, (now - t0) / T), e = 1 - Math.pow(1 - p, 4); bs.forEach(b => { b.textContent = Math.round(+b.dataset.n * e).toLocaleString(loc()); }); if (p < 1) requestAnimationFrame(f); };
    bs.forEach(b => { b.textContent = '0'; }); requestAnimationFrame(f); };
  // the timeline line draws down as each stop comes into view (after a trip or day change, not on quiet redraws)
  const lineIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); lineIO.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }) : null;
  const lineIn = el => { const tl = $('.tl', el); if (!tl || !lineIO || still() || quiet) return; lineIO.disconnect(); tl.classList.add('draw'); $$(':scope > li', tl).forEach(li => lineIO.observe(li)); };
  // hero photo parallax (max 40px): CSS scroll timeline where the browser has it; otherwise one rAF per scroll that reads only scrollY
  // the same frame lets the hero words drift up and fade (--hp 0..1). One number per frame, nothing measured
  if (PAGE === 'home') { let q = 0; const para = !(window.CSS?.supports?.('animation-timeline: scroll()'));
    const sc = () => { q = 0; if (still()) return; const y = Math.min(scrollY, 1400), h = $('.hero');
      if (para) $('.hero-bg')?.style.setProperty('--py', Math.min(40, y * .045).toFixed(1) + 'px');
      if (h) h.style.setProperty('--hp', Math.min(1, y / 620).toFixed(3)); };
    addEventListener('scroll', () => { if (!q && scrollY < 1500) q = requestAnimationFrame(sc); }, { passive: true }); }

  /* ===== All trips: filter by length, mood and type, search, sort. The filters live in the address (?len=1&mood=beach), so a filtered list can be shared */
  const AF = (() => { const q = new URLSearchParams(location.search); return { len: q.get('len') || '', mood: q.get('mood') || '', kind: q.get('type') || '', sort: q.get('sort') || 'new', q: q.get('q') || '' }; })();
  const lenK = x => x.half ? 'half' : x.days >= 2 ? '2' : '1', afOn = () => !!(AF.len || AF.mood || AF.kind || AF.q.trim());
  const allList = () => { const q = AF.q.trim().toLowerCase(), len = x => x.half ? .5 : x.days, cost = x => x.cost ? x.cost.pp : 1e12;
    return trips.filter(x => (!AF.len || lenK(x) === AF.len) && (!AF.mood || x.mood?.includes(AF.mood)) && (!AF.kind || kd(x) === AF.kind)
      && (!q || [tx(x.title), tx(x.sub), ...(x.places || [])].join(' ').toLowerCase().includes(q))).map((x, i) => ({ x, i }))
      .sort((u, v) => (AF.sort === 'short' ? len(u.x) - len(v.x) : AF.sort === 'cheap' ? cost(u.x) - cost(v.x) : 0) || u.i - v.i).map(y => y.x); };
  function allH() {
    const chip = (g, k, l) => `<button data-af="${g}" data-v="${k}" aria-pressed="${AF[g] === k}">${esc(l)}</button>`;
    const lens = [['half', t('half')], ['1', t('f1')], ['2', t('f2')]].filter(([k]) => trips.some(x => lenK(x) === k)), ms = [...new Set(trips.flatMap(x => x.mood || []))];
    const kinds = [['done', t('fDone')], ['pack', t('fPack')], ['plan', t('fPlan')]].filter(([k]) => trips.some(x => kd(x) === k));
    const grp = (k, g, a) => a.length > 1 ? `<div class="flt" role="group" aria-label="${t(k)}"><b>${t(k)}</b>${[['', t('all')], ...a].map(([v, l]) => chip(g, v, l)).join('')}</div>` : '';
    return `<section class="s apage"><div class="wrap"><a class="tlink back" href="./">${ic('left')} ${t('home')}</a>
      <div class="sh"><div><div class="kick">${t('aK')}</div><h1>${rich(t('aT'))}</h1></div><p>${esc(t('aP'))}</p></div>
      <div class="afl">${grp('fLen', 'len', lens)}${grp('fMood', 'mood', ms.map(m => [m, mood(m)]))}${grp('fKind', 'kind', kinds)}
        <div class="afr"><label class="afs">${ic('search')}<input id="aq" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" value="${esc(AF.q)}"></label>
        <label class="afo"><span>${t('sort')}</span><select id="asrt">${[['new', t('sNew')], ['short', t('sShort')], ['cheap', t('sCheap')]].map(([k, l]) => `<option value="${k}" ${AF.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div></div>
      <p class="acount"><b id="acn" aria-live="polite" aria-atomic="true"></b><button class="tlink" id="aclr" hidden>${t('clr')}</button></p><h2 class="sr">${t('aRes')}</h2><div id="ares"></div></div></section>`;
  }
  // the count is a live region that stays in the page (screen readers hear "3 trips"); the filter buttons are never redrawn, so focus stays on them
  function drawAll(anim) {
    const a = allList(), el = $('#ares'); if (!el) return; $('#acn').textContent = cnt(a.length, 'nRes'); $('#aclr').hidden = !afOn();
    const main = AF.kind ? a : a.filter(x => kd(x) !== 'plan'), nx = AF.kind ? [] : a.filter(x => kd(x) === 'plan'); // my own plans go last, smaller: "Next trips"
    el.innerHTML = a.length ? `${main.length ? `<div class="tgrid all">${main.map(x => cardT(x, false)).join('')}</div>` : ''}${nx.length ? `<section class="nx" aria-labelledby="nxh"><h2 id="nxh" class="nxh">${ic('route')} ${t('nxK')}</h2><p>${t('nxP')}</p><div class="tgrid all nxg">${nx.map(x => cardT(x, false)).join('')}</div></section>` : ''}` : `<div class="none">${t('noRes')}</div>`;
    if (anim) stag($$('.tgrid > *', el));
    const q = new URLSearchParams(); if (AF.len) q.set('len', AF.len); if (AF.mood) q.set('mood', AF.mood); if (AF.kind) q.set('type', AF.kind); if (AF.sort !== 'new') q.set('sort', AF.sort); if (AF.q.trim()) q.set('q', AF.q.trim());
    history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : ''));
    wire();
  }
  function wireAll() {
    $$('[data-af]').forEach(b => b.onclick = () => { const g = b.dataset.af; AF[g] = b.dataset.v; $$(`[data-af="${g}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); drawAll(true); });
    let qt; $('#aq').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { AF.q = e.target.value; drawAll(true); }, 200); };
    $('#asrt').onchange = e => { AF.sort = e.target.value; drawAll(true); };
    $('#aclr').onclick = () => { Object.assign(AF, { len: '', mood: '', kind: '', q: '' }); $('#aq').value = ''; $$('[data-af]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === '')); drawAll(true); $('#aq').focus(); };
  }
  // trip not found (unknown or mistyped slug): say what happened and where to go next
  const nfH = () => `<section class="s tpage nf"><div class="wrap"><div class="kick">${t('sNotes')}</div><h1 id="trip-h" tabindex="-1">${rich(t(NF ? 'pnfT' : 'nfT'))}</h1><p>${t(NF ? 'pnfP' : 'nfP')}</p><div class="hero-b"><a class="btn" href="trips">${t('seeAll')} ${ic('right')}</a><a class="tlink" href="./">${t('home')}</a></div></div></section>`;
  // the places: six in a calm grid of three; "Show all" brings in the rest (staggered, focus on the first new one)
  const PL = 6;
  const placeH = (p, i) => `<article class="cd"${!st.allP && i >= PL ? ' hidden' : ''}><div class="cd-p">${pic(p.img, '', p.name)}</div><div class="cd-b"><div class="kick">${esc(tx(p.cat))}${p.area ? ' · ' + esc(p.area) : ''}</div><h3>${esc(p.name)}</h3>${tx(p.note) ? `<p>${esc(tx(p.note))}</p>` : ''}<div class="meta">${p.tix ? `<span>${ic('tick')} ${t('tix')} ${tixT(p.tix)}</span>` : ''}${tipT(p.tips)}</div></div></article>`;
  const wirePlaces = () => { const b = $('#pmore'); if (!b) return; b.onclick = () => { st.allP = true; const hs = $$('#plc > [hidden]'); hs.forEach(e => { e.hidden = false; e.classList.remove('rv'); io?.unobserve(e); }); stag(hs); b.parentElement.remove(); if (hs[0]) { hs[0].tabIndex = -1; hs[0].focus({ preventScroll: true }); } }; };
  // phone menu: Escape or a click outside closes it (Escape puts focus back on the menu button)
  const closeMenu = back => { const nv = $('#nav'), mb = $('#mnu'); if (!nv?.classList.contains('open')) return; nv.classList.remove('open'); mb?.setAttribute('aria-expanded', 'false'); solid(); if (back) mb?.focus(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#nav')?.classList.contains('open')) { e.preventDefault(); closeMenu(true); } });
  document.addEventListener('click', e => { if ($('#nav')?.classList.contains('open') && !e.target.closest?.('#nav, #mnu')) closeMenu(false); });
  function drawPage() {
    no = 0; document.documentElement.lang = lang; setTitle(); const sk = document.querySelector('.skip'); if (sk) sk.textContent = t('skip');
    const H = D.hero || {}, A = D.about && typeof D.about === 'object' ? D.about : null, aName = String(A?.name || ''), places = arr(D.places), ideas = arr(D.ideas), faq = arr(D.faq), links = arr(D.links), strip = arr(D.strip), EX = D.explore || {};
    const anyCost = trips.some(x => x.cost), home = PAGE === 'home', BR = D.brand || 'EXPLORE-IN';
    const k1 = kick(t('sTrips')); st.kF = reel.length ? kick(t('sFoot')) : ''; if (trips.length) { st.k2 = kick(t('sNotes')); st.k3 = anyCost ? kick(t('sBudget')) : ''; }
    // place in the fan: --k = offset from the middle card (signed), --a = distance (the middle card is on top; phones hide the outer ones)
    const fanPos = (i, n) => { const k = i - (n - 1) / 2, a = Math.round(Math.abs(k)); return `style="--k:${k.toFixed(1)};--a:${a}" data-a="${a}"`; };
    const fan = reel.length ? reel.slice(0, 7) : trips.map(x => ({ m: x.cover, name: tx(x.title), slug: x.slug })).filter(r => IMG[r.m]).slice(0, 7);
    const bl = (f, c, w, h) => `<img class="${c}" src="brand/${f}.png" width="${w}" height="${h}" alt="">`; // white over the photo, full colour once the header is solid
    // the logo goes home from the inner pages (to the top on the home page)
    const logo = `<a class="logo" href="${home ? '#main' : './'}" aria-label="${esc(home ? BR : `${BR}: ${t('home')}`)}">${bl('c2-logo-white', 'w', 960, 160)}${bl('c2-logo-color', 'c', 960, 160)}</a>`;
    const flogo = `<a class="logo" href="${home ? '#main' : './'}" aria-label="${esc(home ? BR : `${BR}: ${t('home')}`)}">${bl('c2-symbol', '', 480, 504)}</a>`;
    const head = (k, h, p) => `<div class="sh"><div>${k}<h2>${rich(h)}</h2></div><p>${esc(p)}</p></div>`;
    const made = String(C.made || ''), mD = new Date(made), mOk = made && !isNaN(mD);
    root.innerHTML = `${C.preview ? `<div class="prev">${t('prev')}</div>` : ''}
    <header><div class="wrap hd">${logo}
      <nav id="nav" aria-label="Menu"><a href="${home ? '#explore' : 'trips'}" ${PAGE === 'trips' ? 'aria-current="page"' : ''}>${t('nTrips')}</a>${reel.length ? `<a href="${H0}#footage">${t('nFoot')}</a>` : ''}${places.length ? `<a href="${H0}#places">${t('nPlaces')}</a>` : ''}${ideas.length ? `<a href="${H0}#ideas">${t('sIdeas')}</a>` : ''}${A ? `<a href="${H0}#story">${t('nAbout')}</a>` : ''}${faq.length ? `<a href="${H0}#faq">${t('nFaq')}</a>` : ''}</nav>
      ${langSw()}<a class="btn go" href="${H0}#explore">${t('find')}</a><button class="sv" id="sv" aria-label="${t('saved')}">${ic('mark')}<span>${t('saved')}</span><i id="svn" ${saved().length ? '' : 'hidden'}>${saved().length}</i></button><button class="mnu" id="mnu" aria-label="${t('menu')}" aria-expanded="false" aria-controls="nav">${ic('menu')}</button></div></header>
    ${PAGE === 'trips' ? `<main id="main" tabindex="-1" style="outline:none">${allH()}</main>` : PAGE === 'trip' ? `<main id="main" tabindex="-1" style="outline:none">${st.miss ? nfH() : trips.length ? `<section class="s route tpage" id="trip"></section>${anyCost ? '<section class="s" id="budget"></section>' : ''}` : `<section class="s tpage"><div class="wrap"><div class="none">${t('noT')}</div></div></section>`}</main>` : `<main id="main" tabindex="-1" style="outline:none"><div class="hero ${fan.length > 2 ? '' : 'nofan'}"><div class="hero-bg">${pic(H.img || reel[0]?.m, '100vw', '', false)}</div><div class="hero-in wrap"><div class="kick">${esc(tx(H.kick))}</div><h1>${words(tx(H.title))}</h1><p class="lead">${esc(tx(H.lead))}</p>${tx(H.sub) ? `<p class="sub">${esc(tx(H.sub))}</p>` : ''}
        <div class="hero-b"><a class="btn" href="#explore">${t('find')} ${ic('arr')}</a>${trips.length > 2 ? `<button class="tlink" id="qz">${t('help')} ${ic('right')}</button>` : reel.length ? `<a class="tlink" href="#footage">${t('sFoot')} ${ic('right')}</a>` : ''}</div></div>
        ${fan.length > 2 ? `<div class="fan">${fan.map((r, i) => reel.length ? `<button class="fc" ${fanPos(i, fan.length)} data-reel="${i}"><span class="sr">${t('photo')}: ${esc(r.name)}</span>${pic(r.m, '200px', '', i > 2)}${badge(r)}</button>` : `<a class="fc" ${fanPos(i, fan.length)} href="${tHref(r.slug)}" aria-label="${esc(`${t('read')}: ${r.name}`)}">${pic(r.m, '200px', r.name, i > 2)}</a>`).join('')}</div>` : ''}</div>
      ${tx(H.cap) ? `<p class="hero-cap"><b>${esc(tx(H.cap))}</b>${tx(H.capt) ? ' · ' + esc(tx(H.capt)) : ''}</p>` : ''}
      ${strip.length ? `<div class="strip"><div class="wrap">${strip.map(x => `<span>${ic('ok')}${esc(tx(x))}</span>`).join('')}</div></div>` : ''}
      <section class="s" id="explore"><div class="wrap">${head(k1, tx(EX.title), tx(EX.text))}
        <div id="tlist" class="tgrid ${hlT.length === 1 ? 'one' : ''}">${listT()}</div>${trips.length > hlT.length ? `<div class="more allm"><a class="btn light" href="trips">${t('seeAll')} · ${trips.length} ${ic('right')}</a></div>` : ''}</div></section>
      ${reel.length ? `<section class="s foot" id="footage"></section>` : ''}

      ${places.length ? `<section class="s" id="places"><div class="wrap">${head(kick(t('sPlaces')), t('pT'), t('pP'))}<div class="cards" id="plc">${places.map(placeH).join('')}</div>${!st.allP && places.length > PL ? `<div class="more"><button class="btn light" id="pmore" aria-controls="plc" aria-expanded="false">${t('allP')} · ${places.length} ${ic('right')}</button></div>` : ''}</div></section>` : ''}
      ${ideas.length ? `<section class="s" id="ideas" ${places.length ? 'style="padding-top:0"' : ''}><div class="wrap">${head(kick(t('sIdeas')), t('iT'), t('iP'))}<div class="cards">${ideas.map(p => `<article class="cd"><div class="cd-p">${pic(p.img, '')}<span class="tag idea">${t('idea')}</span></div><div class="cd-b"><div class="kick">${cnt(+p.days || 1, 'day')}${p.km ? ` · ± ${Math.round(p.km)} km` : ''}</div><h3>${esc(tx(p.title))}</h3><p>${esc(arr(p.places).join(' → '))}</p>${p.pp ? `<div class="chips"><span>± ${rp(p.pp)} ${t('perO')}</span></div>` : ''}</div></article>`).join('')}</div></div></section>` : ''}
      ${A ? `<section class="s" id="story" style="padding-top:${anyCost || places.length || ideas.length ? 0 : ''}"><div class="wrap"><div class="story"><div class="story-p">${pic(A.img, '50vw')}<p>${esc(tx(A.quote))}</p></div><div class="story-t">${kick(`${t('sAbout')} ${aName.split(' ')[0]}`)}<h2>${rich(tx(A.title))}</h2><p>${esc(tx(A.text))}</p><div class="sig">${esc(aName)}</div><div class="kick r">${esc(tx(A.role))}</div>${links.length ? `<div class="soc">${links.map(u => `<a class="tlink" href="${esc(u.url)}" target="_blank" rel="noopener noreferrer">${esc(u.name)} ${ic('arr')}</a>`).join('')}</div>` : ''}</div></div></div></section>` : ''}
      ${faq.length ? `<section class="s" id="faq" style="padding-top:0"><div class="wrap fq"><div>${kick(t('sFaq'))}<h2>${rich(t('faqT'))}</h2></div><div>${faq.map(f => `<details><summary>${esc(tx(f.q))}</summary><p>${esc(tx(f.a))}</p></details>`).join('')}</div></div></section>` : ''}
      <div class="end">${(() => { const E = D.end || {}, m = E.img || reel[Math.min(reel.length - 1, 2)]?.m; return (m ? pic(m, '100vw') : '') + `<div class="kick">${tx(E.kick) ? esc(tx(E.kick)) : t('endK')}</div><h2>${tx(E.title) ? rich(tx(E.title)) : rich(t('endT'))}</h2>`; })()}<a class="btn light" href="#explore">${t('find')} ${ic('arr')}</a></div></main>`}
    <footer><div class="wrap ft">${flogo}<span>© ${mOk ? made.slice(0, 4) + ' ' : ''}${esc(aName || BR)}</span>${mOk ? `<span>${t('upd')} ${mD.toLocaleDateString(loc(), dF)}</span>` : ''}</div></footer>`;
    // language switch: a quiet redraw (no reveal, no intro, no timeline drawing), same scroll position, focus back on the switch
    onLang(() => { const y = scrollY; quiet = true; try { drawPage(); } catch (e) { fail(e); } finally { quiet = false; } scrollTo({ top: y, behavior: 'instant' }); $$('[data-l]').find(b => b.offsetParent && (b.dataset.l === lang || innerWidth <= 520))?.focus({ preventScroll: true }); });
    $('#sv').onclick = savedBox; if ($('#qz')) $('#qz').onclick = quiz;
    const nv = $('#nav'), mb = $('#mnu'); mb.onclick = () => { const o = !nv.classList.contains('open'); nv.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); solid(); if (o) $('a', nv)?.focus(); };
    $$('a', nv).forEach(a => a.addEventListener('click', () => closeMenu(false)));
    if (PAGE === 'trips') { drawAll(); wireAll(); } else if (PAGE === 'trip' && trips.length && !st.miss) drawTrip(!quiet); else wire();
    drawReel(); wirePlaces(); solid();
    // first visit only: per-element reveal and the hero intro (from dark, title lines, lead, buttons, the fan dealt out; done by about 2.2s)
    if (!drawn && !quiet) { reveal(root); const h = $('.hero'); if (h && !still()) { h.classList.add('intro'); setTimeout(() => h.classList.remove('intro'), 2400); } }
    drawn = true;
  }
  const draw = () => { try { drawPage(); } catch (e) { fail(e); } };
  draw();
  if (/^#\w+$/.test(location.hash)) setTimeout(() => go(location.hash.slice(1)), 60);
  addEventListener('hashchange', () => { const s = (/^#trip\/([\w-]+)/.exec(location.hash) || [])[1]; if (s) openTrip(s); });
})().catch(e => { console.error(e); const r = document.getElementById('root'); if (r && !r.querySelector('main')) r.innerHTML = '<main class="soon" id="main"><p role="alert">The page couldn\'t load. Try again in a moment.</p></main>'; });
// photos with an own area per shape: each frame takes the area of the shape closest to it (banner, wide, PDF, card, phone)
(() => { const AS = [['ban', 3.5], ['wide', 16 / 9], ['pdf', 186 / 88], ['card', 4 / 3], ['phone', 9 / 16]];
  const pick = r => AS.reduce((b, s) => Math.abs(Math.log(r / s[1])) < Math.abs(Math.log(r / b[1])) ? s : b)[0];
  const run = () => document.querySelectorAll('img[data-crs]').forEach(im => { const b = im.parentElement.getBoundingClientRect(); if (!b.height) return; let s; try { s = JSON.parse(im.dataset.crs); } catch { return; }
    const c = s[pick(b.width / b.height)]; if (!c || im.dataset.crk === pick(b.width / b.height)) return; im.dataset.crk = pick(b.width / b.height);
    im.style.objectPosition = c.x + '% ' + c.y + '%'; const z = +c.z || 1; im.style.scale = im.dataset.crh !== 'pos' && z > 1 ? z : ''; im.style.transformOrigin = c.x + '% ' + c.y + '%'; });
  let q = 0; const later = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; run(); }); };
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', () => { document.querySelectorAll('img[data-crk]').forEach(i => delete i.dataset.crk); later(); }); })();
// straightened photos: turn by a degrees and zoom just enough that no empty corner shows in this frame
(() => { const k = (a, r) => { const t = Math.abs(a) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return Math.max(c + s / r, c + s * r); };
  const run = () => document.querySelectorAll('img[data-cra]').forEach(im => { if (im.dataset.crh === 'pos') return; const b = im.parentElement.getBoundingClientRect(); if (!b.height) return; const a = +im.dataset.cra, r = b.width / b.height;
    const z = +im.dataset.crz || 1; im.style.rotate = a + 'deg'; im.style.scale = (z * k(a, r)).toFixed(3); });
  let q = 0; const later = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; run(); }); };
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', later); })();
