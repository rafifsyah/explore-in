'use strict';
// EXPLORE-IN landing page. Shows isi/content.json (written by "Terbitkan" in the dashboard) and nothing else
(async () => {
  const root = document.getElementById('root'), $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  let lang = store.get('ei_lang') || (/^(id|ms)/i.test(navigator.language) ? 'id' : 'en');
  const P = { wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8.300 18.900z"/><path d="M9 9.500c.3 2.700 2.800 5.200 5.500 5.500l1-1.700-2-1-.9.8a5 5 0 0 1-1.700-1.700l.8-.9-1-2z"/>', link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/>', arr: '<path d="M7 17 17 7M9 7h8v8"/>', right: '<path d="M4 12h16m-6-6 6 6-6 6"/>', left: '<path d="M20 12H4m6-6-6 6 6 6"/>', mark: '<path d="M6 4h12v17l-6-4-6 4z"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', vid: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', drone: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><rect x="9" y="9.5" width="6" height="5" rx="1.5"/><path d="M7 8l2 2M17 8l-2 2M7 16l2-2M17 16l-2-2"/>', tick: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>' };
  // two pages: the home page and "trips" (every trip, with filters). Links back home are relative, so the preview under /preview/ works the same
  // three pages from one file: home, "trips" (every trip, with filters) and "trip?t=<slug>" (the notes of one trip)
  // the static copy for GitHub Pages (data-static) gives every trip its own folder "trip/<slug>/" (with <base> to the site root), because a static host cannot read "?t="
  const ST = document.documentElement.hasAttribute('data-static');
  const pathSlug = (p = location.pathname) => { const g = /\/trip\/([^/]+)\/(?:index\.html)?$/.exec(p); try { return g ? decodeURIComponent(g[1]) : null; } catch { return null; } };
  const plSlug = (p = location.pathname) => { const g = /\/place\/([^/]+)\/(?:index\.html)?$/.exec(p); try { return g ? decodeURIComponent(g[1]) : null; } catch { return null; } }; // a place's own page, the same two address forms
  const NF = document.documentElement.hasAttribute('data-nf'), ROOT = new URL('./', document.baseURI).href; let PAGE = NF ? 'trip' : /\/trips(\.html)?\/?$/.test(location.pathname) ? 'trips' : /\/trip(\.html)?\/?$/.test(location.pathname) || pathSlug() ? 'trip' : /\/place(\.html)?\/?$/.test(location.pathname) || plSlug() ? 'place' : 'home', H0 = PAGE === 'home' ? '' : './';
  const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  // motion: CSS draws it; JS only decides. Reduced motion = no movement, no parallax, no view transitions
  const RM = matchMedia('(prefers-reduced-motion: reduce)'), still = () => RM.matches, motionMs = ms => still() ? 0 : ms;
  const arr = a => Array.isArray(a) ? a.filter(v => v != null) : [];
  const tHref = s => ST ? 'trip/' + encodeURIComponent(s) + '/' : 'trip?t=' + encodeURIComponent(s); // a trip's own page: real links everywhere (new tab, copy link, crawlers)
  const pHref = s => ST ? 'place/' + encodeURIComponent(s) + '/' : 'place?t=' + encodeURIComponent(s);
  const slugIn = h => { try { const u = new URL(h, document.baseURI); return u.searchParams.get('t') || pathSlug(u.pathname) || plSlug(u.pathname); } catch { return null; } }; // the trip a link or address points to (either form)
  const SROOT = ($('link[rel=canonical]')?.href || ROOT).replace(/(?:trips(?:\.html)?|(?:trip|place)(?:\.html)?(?:\?t=[^#]*|\/[^/]+\/)?)$/, '');
  const DK = (f, img) => `<picture><source media="(prefers-color-scheme:dark)" srcset="brand/${f}.png">${img}</picture>`; // the brand's own file for dark backgrounds
  const LOGO = DK('c2-symbol-dark', '<img src="brand/c2-symbol.png" width="480" height="504" alt="EXPLORE-IN">'); // the brand logo file (Brand Guidelines): never typed again
  // fixed words of the page: [Indonesian, English]. Your own texts come from the dashboard
  const W = {
    soonT: ['Segera *hadir.*', 'Coming *soon.*'], soonP: ['Catatan trip-nya lagi disiapin. Mampir lagi nanti, ya.', "The trip notes are on their way. Check back a little later."],
    prev: ['Pratinjau. Versi ini belum terbit dan cuma lu yang bisa lihat.', "Preview. This version isn't published and only you can see it."],
    pnK: ['Rute singkat', 'Short route'], pnT: ['Lagi di mana, *punya berapa jam?*', 'Where are you, *and how many hours?*'], pnP: ['Rute dari tempat yang udah gua datangi, dihitung dari tempat lu sekarang sampai balik lagi.', "A route through places I've been, from where you are and back again."],
    pnW: ['Mulai dari', 'Starting from'], pnS: ['Jam berangkat', 'Leaving at'], pnH: ['Waktu yang lu punya', 'Time you have'], pnV: ['Naik apa', 'Getting around by'], pnGo: ['Susun rute', 'Build a route'], pnGeo: ['Lokasi gua sekarang', 'My current location'], hr: ['jam', 'hour|hours'], mt: ['Motor', 'Scooter'], cr: ['Mobil', 'Car'],
    pnNo: ['Waktunya belum cukup buat pulang pergi dari sana. Coba tambah jamnya atau berangkat lebih pagi.', "That's not enough time for a round trip from there. Try adding hours or leaving earlier."], pnGe: ['Lokasi lu nggak kebaca. Pilih areanya aja dari daftar.', "Your location couldn't be read. Pick an area from the list instead."], pnFar: ['Kayaknya lu lagi di luar Lombok. Pilih areanya aja dari daftar.', "You seem to be outside Lombok. Pick an area from the list instead."],
    pnR: ['Rute', 'Route'], pnLv: ['Berangkat', 'Set off'], pnBk: ['Sampai lagi', 'Back again'], pnL: ['Jam ramai motret gua', 'When I shoot here most'], pnRe: ['Urutan ini pernah gua jalanin:', "I've done this order myself:"], pnGm: ['Buka rutenya di Google Maps', 'Open the route in Google Maps'], pnF: ['Jam dan jaraknya perkiraan: garis lurus dikali 1,35, tanpa macet. Lokasi lu cuma dihitung di perangkat ini.', 'Times and distances are estimates: straight line times 1.35, no traffic. Your location is only used on this device.'], pnTx: ['tiket per orang', 'tickets per person'], pnFu: ['bensin', 'fuel'], pnSt: ['di sini', 'here'],
    moK: ['Bulan ini', 'This month'], moT: ['{m} *di Lombok.*', '{m} *in Lombok.*'], moP: ['Foto dari bulan yang sama di arsip gua, jadi lu tahu kira-kira pemandangannya kayak apa.', "Photos from the same month in my archive, so you know roughly what it looks like."], moWet: ['Biasanya musim hujan: bukit lagi hijau, siapin jas hujan.', 'Usually rainy season: the hills are green, pack a raincoat.'], moMid: ['Biasanya masa peralihan: pagi cerah, sore bisa hujan.', 'Usually in between seasons: clear mornings, rain possible later in the day.'], moDry: ['Biasanya musim kering: langit lebih cerah, bukit mulai kecokelatan.', 'Usually dry season: clearer skies, and the hills turn golden brown.'], moN: ['Bulan', 'Month'],
    jmT: ['Satu tempat, *banyak waktu.*', 'One place, *many hours.*'], jmP: ['Geser dari pagi ke malam. Jamnya jam asli, harinya bisa beda-beda.', 'Slide from morning to night. The times are real, the days may differ.'], jmR: ['Pilih waktu', 'Choose a time'], su_sunrise: ['Matahari terbit', 'Sunrise'], su_pagi: ['Pagi', 'Morning'], su_siang: ['Siang', 'Midday'], su_sore: ['Sore', 'Afternoon'], su_sunset: ['Matahari terbenam', 'Sunset'], su_senja: ['Senja', 'Dusk'], su_malam: ['Malam', 'Night'],
    htT: ['Hitung buat lu', 'Work it out for you'], htN: ['Jumlah orang', 'Number of people'], htA: ['Tambah orang', 'Add a person'], htK: ['Kurangi orang', 'Remove a person'], htO: ['Catatan asli gua:', 'My original notes:'], htB: ['Balik ke catatan asli', 'Back to my notes'], htF: ['Dihitung dari catatan gua: tiket dan makan per orang, bensin dan parkir per kendaraan ({v} orang per {k}), kamar per dua orang. Sewa kendaraan nggak termasuk.', 'Worked out from my notes: tickets and food per person, fuel and parking per vehicle ({v} people per {k}), rooms per two people. Vehicle rental not included.'],
    pvMap: ['Peta', 'Map'], pmP: ['{n} tempat yang udah gua datangi di {k} kabupaten dan kota.', "{n} places I've been to, across {k} regencies and cities."], pmP1: ['{n} tempat yang udah gua datangi.', "{n} places I've been to."], pmD: ['Titik kecil: pernah gua datangi, catatannya belum ada.', "Small dots: I've been there, notes still to come."],
    cmB: ['Bandingkan dua tempat', 'Compare two places'], cmT: ['Pilih yang *mana?*', 'Which *one?*'], cmA: ['Tempat pertama', 'First place'], cmZ: ['Tempat kedua', 'Second place'], cmC: ['Jenis', 'Kind'], cmTx: ['Tiket', 'Ticket'], cmH: ['Jam gua paling sering motret', 'When I shoot there most'], cmS: ['Biasanya gua di sana', 'How long I usually stay'], cmV: ['Kunjungan gua', 'My visits'], cmM: ['Cahaya di arsip gua', 'Light in my archive'], cmR: ['Ada di trip', 'In these trips'], cmK: ['Jarak antar keduanya {k} lewat jalan, perkiraan.', 'About {k} apart by road, an estimate.'], cmX: ['belum gua catat', 'not noted yet'], cmW: ['Bandingkan sama tempat lain', 'Compare with another place'],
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
    dStay: ['Nginep di sini', 'Stayed the night here'], dFood: ['Makan & ngopi di sini', 'Ate & had coffee here'], dPass: ['Cuma mampir, nggak nginep', 'Just stopped by, no overnight stay'],
    prf: ['Dibuktikan sendiri', 'Been there myself'], prN: ['malam nginep di sini', 'night stayed here|nights stayed here'], prS: ['pernah nginep di sini', 'stayed overnight here'], prF: ['makan di sini', 'ate here'], prV: ['pernah ke sini, belum nginep', 'visited, not stayed overnight'], prD: ['kali ke sini', 'visit|visits'],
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
    hrT: ['Jam terbaik, *dari jam file gua.*', 'Best hours, *from my own footage.*'], hrMost: ['Gua paling sering motret di sini jam {h}.', 'I took most of my footage here at {h}.'], hrP: ['Dihitung dari jam asli foto dan video gua, {n} kunjungan.', 'Counted from the real time of my photos and videos, {n} visits.'], hrRec: ['Jam yang gua saranin', 'The hours I recommend'], hrAll: ['Jam lain', 'Other hours'],
    plSay: ['Yang gua tulis *waktu ke sini.*', 'What I wrote *when I was here.*'], plNear: ['Tempat terdekat', 'Places nearby'], plMap: ['Di peta', 'On the map'], plGm: ['Buka di Google Maps', 'Open in Google Maps'], plOpen: ['Buka halaman tempat ini', 'Open this place'], plTtl: ['{n}, Lombok: waktu terbaik dan catatan jalan', '{n}, Lombok: best time and field notes'],
    nfPl: ['Tempat ini *nggak ketemu.*', "This place *isn't here.*"], nfPlP: ['Mungkin link-nya salah ketik, atau tempatnya udah nggak ditampilin.', 'The link may have a typo, or the place was taken down.'], nfPlTtl: ['Tempat tidak ditemukan', 'Place not found'],
    shWa: ['Kirim lewat WhatsApp', 'Share on WhatsApp'], shCp: ['Salin link', 'Copy link'], shOk: ['Link disalin', 'Link copied'], shNo: ['Gagal menyalin', "Couldn't copy"], flT: ['Mau ikut *trip berikutnya?*', 'Along for *the next trip?*'], flP: ['Foto dan video dari jalan ada di sini juga.', 'Photos and videos from the road are here too.'],
    itin: ['Rute per jam', 'The route, hour by hour'], aRes: ['Hasil', 'Results'], nfT: ['Trip ini *nggak ketemu.*', "This trip *isn't here.*"], nfP: ['Mungkin link-nya salah ketik, atau trip-nya udah diturunin. Semua trip yang ada bisa dilihat di sini.', 'The link may have a typo, or the trip was taken down. Every trip that is up is listed here.'],
    allP: ['Lihat semua tempat', 'Show all places'], pfL: ['Sorotan tempat', 'Place highlights'], gNat: ['Alam & desa', 'Nature & villages'], gStop: ['Tempat singgah', 'Stays & food'], nPl: ['tempat', 'place|places'], pfP: ['Tempat sebelumnya', 'Previous place'], pfN: ['Tempat berikutnya', 'Next place'],
    pvFlow: ['Sorot', 'Spotlight'], pvGrid: ['Lihat semua', 'Show all'], pCat: ['Jenis tempat', 'Kind of place'], pView: ['Tampilan', 'View'], pTrips: ['Trip yang lewat sini', 'Trips that stop here'], pPh: ['Lihat foto', 'See photos'], pGo: ['Lihat tempat ini', 'See this place'], moreT: ['Trip lainnya', 'More trips'], lbN: ['Penampil foto', 'Photo viewer'], ph: ['foto', 'photo'], days: ['Hari dalam trip ini', 'Days of this trip'], retry: ['Muat ulang', 'Reload'],
  };
  const en = () => lang === 'en' ? 1 : 0, t = k => W[k][en()], cnt = (n, k) => { const a = t(k).split('|'); return `${n} ${n === 1 ? a[0] : a[1] || a[0]}`; };
  const tx = o => o == null ? '' : typeof o === 'string' ? o : o[lang] || o.id || o.en || '';
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, ' <br>'); // the space keeps the words apart for screen readers and copied text
  // one number style per language, the same as in the texts: EN Rp10,000 · ID Rp10.000
  const loc = () => en() ? 'en-GB' : 'id-ID', rp = n => 'Rp' + Math.round(n).toLocaleString(loc());
  const MOOD = { waterfall: ['Air terjun', 'Waterfalls'], beach: ['Pantai & senja', 'Beaches & sunsets'], highland: ['Dataran tinggi', 'Highlands'], slow: ['Kopi & santai', 'Coffee & slow stays'] };
  const mood = m => MOOD[m] ? MOOD[m][en()] : m;
  // the title split into words for the intro (markup from rich() stays intact; the 11th word on starts together)
  const words = s => { let n = 0; return rich(s).replace(/(^|>)([^<]+)/g, (m, a, txt) => a + txt.split(/(\s+)/).map(w => w && !/^\s+$/.test(w) ? `<span class="w" style="--w:${Math.min(n++, 10)}"><span class="wi">${w}</span></span>` : w).join('')); };
  // one error screen for everything: no content, broken content, a bug while drawing
  const fail = e => { if (e) console.error(e); document.documentElement.lang = lang; root.innerHTML = `<main class="soon" id="main">${LOGO}<p role="alert">${t('err')}</p><a class="btn" href="${esc(location.pathname + location.search)}">${t('retry')}</a></main>`; };

  // while the content arrives the page already shows its frame (logo, bars where the text and photos come), never a blank page
  if (!root.firstElementChild || root.firstElementChild.tagName === 'NOSCRIPT') root.innerHTML = `<main class="sk-page" id="main" aria-busy="true" aria-label="${lang === 'id' ? 'Memuat' : 'Loading'}">${LOGO}<div class="sk sk-hero"></div><div class="sk sk-l"></div><div class="sk sk-l sk-s"></div><div class="sk-row"><div class="sk sk-c"></div><div class="sk sk-c"></div><div class="sk sk-c"></div></div></main>`;
  // photos fade in once they are there (one that is already loaded just shows)
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (!n.querySelectorAll) return; [...(n.tagName === 'IMG' ? [n] : []), ...n.querySelectorAll('img')].forEach(im => { if (im.complete || im.dataset.ld) return; im.dataset.ld = '1'; im.classList.add('ld-wait'); const done = () => { im.classList.remove('ld-wait'); im.classList.add('ld-in'); }; im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); }); }))).observe(root, { childList: true, subtree: true });
  // "no-cache": asks the server every time (a new version shows at once) but an unchanged file is not downloaded again
  let C; try { const r = await fetch('isi/content.json', { cache: 'no-cache' }); if (!r.ok) throw 0; C = await r.json(); if (!C || typeof C !== 'object') throw 0; } catch { fail(); return; }
  const D = C.data && typeof C.data === 'object' ? C.data : null, IMG = C.img || {};
  if (D?.ui && typeof D.ui === 'object') Object.entries(D.ui).forEach(([k_, v]) => { const k = k_.replace(/^_/, ''); if (W[k] && v && typeof v === 'object') W[k] = [String(v.id || v.en || W[k][0]), String(v.en || v.id || W[k][1])]; }); // labels you rewrote in the dashboard
  const langSw = () => `<div class="lang" role="group" aria-label="Bahasa / Language"><button data-l="id" aria-pressed="${!en()}">ID</button><button data-l="en" aria-pressed="${!!en()}">EN</button></div>`;
  const onLang = redraw => $$('[data-l]').forEach(b => b.onclick = () => { lang = b.dataset.l; store.set('ei_lang', lang); redraw(); });
  if (C.off || !D) { const soon = () => { document.documentElement.lang = lang; root.innerHTML = `<main class="soon" id="main">${LOGO}<h1>${rich(t('soonT'))}</h1><p>${t('soonP')}</p>${langSw()}</main>`; onLang(soon); }; return soon(); }

  // crop = the part of the photo you chose in the dashboard: x / y focus and zoom. 'full' = the whole photo (viewer), 'pos' = focus only (small thumbs)
  const CROP = D.crop || {}, cropSt = (m, how) => { const c = CROP[m]; if (!c || how === 'full') return ''; const x = +c.x, y = +c.y, z = +c.z || 1; return ` style="object-position:${x}% ${y}%;${how !== 'pos' && z > 1 ? `scale:${z};transform-origin:${x}% ${y}%` : ''}"${c.s ? ` data-crs="${esc(JSON.stringify(c.s))}"` : ''}${c.s || c.a ? ` data-crh="${how || ''}"` : ''}${c.a ? ` data-cra="${+c.a}" data-crz="${z}"` : ''}`; };
  // every published width of a photo for srcset: the small copy, the extra widths of the build (v = [480, 960] -> <name>_480.jpg; content published before
  // that has none and keeps working), the 1600 px copy and the sharp opening copy. sz = how wide it shows: a key of SZ, a full sizes value, or the width
  // above 860 px. lazy: true = load when near (below the fold), false = at once, 'hi' = at once and first (the opening photo, the LCP)
  const SZ = { thumb: '96px', gal: '(max-width:520px) 50vw, (max-width:860px) 33vw, 220px', card: '(max-width:860px) 100vw, (max-width:1100px) 50vw, 33vw', cf: '(max-width:620px) 72vw, 480px' };
  const widths = g => { const b = String(g.f).replace(/\.jpg$/, ''), a = [[g.s, +g.sw || Math.round(g.w * 720 / Math.max(g.w, g.h))], ...arr(g.v).filter(w => +w > 0).map(w => [`${b}_${+w}.jpg`, +w]), [g.f, +g.w], ...(g.hd ? [[g.hd, +g.hw]] : [])], seen = new Set();
    return a.filter(([f, w]) => f && w > 0 && !seen.has(w) && seen.add(w)).sort((p, q) => p[1] - q[1]); };
  // a fan card is 3:4 and the photo covers it: a wide photo needs as many more pixels as it is wider than the card
  const fanSz = m => { const g = IMG[m], k = g ? Math.max(1, 4 / 3 * g.w / g.h) : 1; return [[620, 118], [860, 150], [0, 210]].map(([q, w]) => (q ? `(max-width:${q}px) ` : '') + Math.round(w * k) + 'px').join(', '); };
  const pic = (m, sz, alt = '', lazy = true, how = '') => { const g = IMG[m]; if (!g) return ''; const sizes = !sz ? '160px' : (SZ[sz] && (sz === 'card' && lazy ? 'auto, ' : '') + SZ[sz]) || (sz.includes('(') ? sz : `(max-width:860px) 100vw, ${sz}`);
    return `<img${cropSt(m, how)} src="isi/media/${sz && sz !== 'thumb' ? g.f : g.s}" srcset="${widths(g).map(([f, w]) => `isi/media/${f} ${w}w`).join(', ')}" sizes="${sizes}" ${lazy === 'hi' ? 'fetchpriority="high"' : lazy ? 'loading="lazy" decoding="async"' : ''} width="${g.w}" height="${g.h}" alt="${esc(alt)}">`; };
  // words for a photo that says what is on it: the place it was taken at (a stop, a place, the footage wall), else the trip and its number
  const CAP = (() => { const o = {}, put = (m, n) => { if (m && n && !o[m]) o[m] = String(n); }; arr(D.trips).forEach(x => arr(x.plan).forEach(d => arr(d.stops).forEach(s => put(s.img, s.name)))); arr(D.places).forEach(p => put(p.img, p.name)); arr(D.reel).forEach(r => put(r.m, r.name)); return o; })();
  // defensive defaults: one empty or missing field in content.json must never blank the page
  const trips = arr(D.trips).filter(x => typeof x === 'object' && x.slug).map(x => { const plan = arr(x.plan).filter(d => typeof d === 'object').map(d => ({ ...d, stops: arr(d.stops).filter(s => typeof s === 'object') }));
    const c = x.cost && typeof x.cost === 'object' ? x.cost : null, ppl = +c?.people || 1, tot = +c?.total || 0;
    return { ...x, slug: String(x.slug), places: arr(x.places).map(String), plan: plan.length ? plan : [{ stops: [] }], photos: arr(x.photos), mood: arr(x.mood), days: +x.days || 1,
      cost: c ? { ...c, people: ppl, total: tot, pp: +c.pp || Math.round(tot / ppl), items: arr(c.items).filter(i => typeof i === 'object').map(i => ({ ...i, amount: +i.amount || 0, pp: +i.pp || Math.round((+i.amount || 0) / ppl) })) } : null }; });
  const byId = Object.fromEntries(trips.map(x => [x.slug, x])), reel = arr(D.reel).filter(r => IMG[r.m]);
  const findT = s => s == null || s === '' ? null : byId[s] || trips.find(x => x.slug.toLowerCase() === String(s).toLowerCase()) || null; // slugs match without case, like the server
  const findP = s => s == null || s === '' ? null : arr(D.places).find(p => p.slug && String(p.slug).toLowerCase() === String(s).toLowerCase()) || null;
  // what a trip is: travelled (done), a route package for visitors (pack), or my own plan not travelled yet (plan; older files without pk too)
  const kd = x => x.kind !== 'plan' ? 'done' : x.pk === 'paket' ? 'pack' : 'plan';
  const hlT = trips.some(x => x.hl) ? trips.filter(x => x.hl) : (trips.some(x => kd(x) !== 'plan') ? trips.filter(x => kd(x) !== 'plan') : trips).slice(0, 3);
  const rcap = r => [r.name, tx(r.cat), r.v ? t('vid') : r.d ? t('drn') : ''].filter(Boolean).join(' · ');
  const badge = r => r.v ? `<span class="vb">${ic('vid')} ${t('vid')}</span>` : r.d ? `<span class="vb">${ic('drone')} ${t('drn')}</span>` : '';
  const hashTrip = () => (/^#trip\/([\w-]+)/.exec(location.hash) || [])[1] || (PAGE === 'trip' ? new URLSearchParams(location.search).get('t') || pathSlug() : null);
  // an old link to a trip on the home page (#trip/slug) now opens the trip's own page
  if (PAGE === 'home' && /^#trip\/[\w-]+/.test(location.hash)) { location.replace(tHref(hashTrip())); return; }
  const want = hashTrip(), hit = findT(want);
  const wantP = PAGE === 'place' ? new URLSearchParams(location.search).get('t') || plSlug() : null;
  // an unknown slug on the trip page = "trip not found" (the server answers 404 too); no slug at all = the first trip
  const st = { mood: '', trip: hit?.slug || trips[0]?.slug, place: findP(wantP)?.slug || '', miss: NF || (PAGE === 'trip' && !!want && !hit) || (PAGE === 'place' && !findP(wantP)), day: 0, per: 'grp', k2: '', k3: '', road: true, edit: false, allP: false };
  // static copy, old address "trip.html?t=<slug>" (or "trip" without a slug): its canonical is the trip's own folder, and the page moves there (title and link preview of that trip)
  if (ST && PAGE === 'trip' && !NF && !pathSlug() && (hit || !want) && trips.length) { const u = new URL(tHref((hit || trips[0]).slug), document.baseURI).href, cl = $('link[rel=canonical]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }));
    cl.href = u; location.replace(u + location.hash); return; }
  if (PAGE === 'trip' && hit && hit.slug !== want && !location.hash) history.replaceState({ t: hit.slug }, '', tHref(hit.slug));
  const saved = () => { try { return JSON.parse(store.get('ei_saved') || '[]').filter(s => byId[s]); } catch { return []; } };
  const dF = { day: 'numeric', month: 'long', year: 'numeric' }, dt = d => new Date(d + 'T00:00');
  const when = w => { try { return !w?.from ? '' : !w.to ? dt(w.from + '-01').toLocaleDateString(loc(), { month: 'long', year: 'numeric' }) : w.from === w.to ? dt(w.from).toLocaleDateString(loc(), dF) : new Intl.DateTimeFormat(loc(), dF).formatRange(dt(w.from), dt(w.to)); } catch { return ''; } };
  const lenT = x => x.half ? t('half') : cnt(x.days, 'day') + (x.days > 1 ? ' ' + cnt(x.days - 1, 'night') : '');
  const durT = n => { const h = Math.floor(n / 60), m = n % 60; return en() ? [h && h + ' h', m && m + ' min'].filter(Boolean).join(' ') : [h && h + ' jam', m && m + ' menit'].filter(Boolean).join(' '); };
  const tixT = k => k.amount ? `${rp(k.amount)} ${t(k.per === 'kendaraan' ? 'perK' : 'perO')}` : t('free');
  const tipT = a => arr(a).map(p => `<span>${ic('sun')}<span><b>${tx(p.act) ? esc(tx(p.act)) + ' ' : ''}${esc(p.from)}${p.to ? '–' + esc(p.to) : ''}</b>${tx(p.note) ? ' · ' + esc(tx(p.note)) : ''}</span></span>`).join('');
  const phAlt = (x, m, i) => { const n = tx(x.title).replace(/\*/g, ''); return CAP[m] ? `${CAP[m]} · ${n}` : `${n}, ${t('ph')} ${i + 1}`; };
  const bkL = (on, x) => `${t(on ? 'unsave' : 'save')}: ${tx(x.title)}`;
  const bk = x => { const on = saved().includes(x.slug); return `<button class="bk" data-save="${x.slug}" aria-pressed="${on}" aria-label="${esc(bkL(on, x))}" title="${t(on ? 'unsave' : 'save')}">${ic('mark')}</button>`; };
  let no = 0; const kick = s => `<div class="kick">${PAGE === 'trip' || PAGE === 'place' ? '' : String(++no).padStart(2, '0') + ' / '}${esc(s)}</div>`; // numbered sections on the home page only

  // one link per card (the button-styled one); the photo links too for the mouse, but is not a second tab stop
  const cardT = (x, big) => `<article class="tc${big ? ' big' : ''}"><div class="tc-p"><a class="tc-pa" href="${tHref(x.slug)}" tabindex="-1" aria-hidden="true">${pic(x.cover, big ? '55vw' : 'card')}</a>${x.kind === 'plan' ? (kd(x) === 'pack' ? `<span class="tag idea">${ic('route')} ${t(x.when?.open ? 'openT' : 'pack')}</span>` : `<span class="tag idea plt">${ic('route')} ${t('plnT')}</span>`) : `<span class="tag">${ic('ok')} ${t('done')}</span>`}</div>
    <div class="tc-b"><div class="kick">${lenT(x)}${x.when ? ' · ' + when(x.when) : ''}</div><h3>${esc(tx(x.title))}</h3>${kd(x) === 'plan' ? `<p>${t('plCard')}</p>` : tx(x.sub) ? `<p>${esc(tx(x.sub))}</p>` : ''}<p class="pl">${esc(x.places.join(' · '))}</p>
      ${x.mood?.length ? `<div class="chips">${x.mood.map(m => `<span>${esc(mood(m))}</span>`).join('')}</div>` : ''}
      <div class="est"><div>${x.cost ? `<div class="kick">${t('est')} · ${cnt(x.cost.people, 'ppl')}</div><b>${rp(x.cost.total)}</b><small>${t(x.kind === 'plan' ? 'estP' : 'estN')}</small>` : `<small>${t('noEst')}</small>`}</div>${bk(x)}</div>
      <a class="btn" href="${tHref(x.slug)}" aria-label="${t('read')}: ${esc(tx(x.title))}">${t('read')} ${ic('arr')}</a></div></article>`;
  // bento: the first trip wide, the rest in thirds; empty cells are filled with real footage only when that is switched on (D.fill)
  const tileT = (r, i, sz = '(max-width:620px) 100vw, 33vw') => `<button class="tile" data-reel="${i}"><span class="sr">${t('photo')}:</span> ${pic(r.m, sz, '')}${badge(r)}<span class="cap"><b>${esc(r.name)}</b>${esc(tx(r.cat))}</span></button>`;
  const listT = () => { const a = hlT; if (!a.length) return `<div class="none">${t('noT')}</div>`;
    const used = a.length === 1 ? 12 : 8 + (a.length - 1) * 4, fill = D.fill ? (12 - used % 12) % 12 / 4 + (a.length === 1 ? 3 : 0) : 0, skip = CFN();
    return a.map((x, i) => cardT(x, i === 0)).join('') + reel.slice(skip, skip + fill).map((r, i) => tileT(r, i + skip)).join(''); };
  let ISPLAN = false, ISPACK = false; // the trip on screen is a plan: no stories, times are estimates
  const stopH = s => s.edge ? `<li><div class="tm">${esc(s.t || '')}</div><div class="st edge">${s.sp || !s.name || /^(rumah|home|kantor|office|work|tempat kerja)$/i.test(String(s.name).trim()) ? t(s.edge === 'end' ? 'goBack' : 'goOut') : `${t(s.edge)} <b>${esc(s.name)}</b>`}</div></li>`
    : `<li><div class="tm">${esc(s.t || '')}${s.t ? `<small>${ISPLAN || ISPACK ? t('estT') : 'WITA ±'}</small>` : ''}</div><div class="st"><div class="kick">${esc(tx(s.cat))}</div><h3>${placeBy[s.name]?.slug ? `<a class="st-a" href="${pHref(placeBy[s.name].slug)}">${esc(s.name)}</a>` : esc(s.name)}</h3>${!ISPLAN && noteT(s) ? `<p${ISPACK ? ' class="tip"' : ''}>${ISPACK ? `<b>${t('tipL')}:</b> ` : ''}${esc(noteT(s))}</p>` : ''}
      ${s.tix || arr(s.tips).length || (s.stay && !night(s)) || arr(s.does).length ? `<div class="meta">${s.tix ? `<span>${ic('tick')} ${t('tix')} ${tixT(s.tix)}</span>` : ''}${tipT(s.tips)}${arr(s.does).length ? `<span>${ic('ok')} ${arr(s.does).map(k => t(k === 'stay' ? 'dStay' : k === 'pass' ? 'dPass' : 'dFood')).join(' · ')}</span>` : ''}${s.stay && !night(s) ? `<span>${ic('clock')} ${t('stayM').replace('{n}', durT(s.stay))}</span>` : ''}</div>` : ''}${actsH(s)}${IMG[s.img] ? `<button data-lb="${s.img}"><span class="sr">${t('photo')}:</span>${pic(s.img, '45vw', s.name)}</button>` : ''}</div></li>`;
  // a night there: how long the visit lasted says nothing (it ended the next morning), so the stop says it was where the trip slept ("Stayed the night here")
  const night = s => arr(s.does).includes('stay');
  // the note carries the raw arrival time (13:54) while the badge is rounded (13:55): the text takes the badge time. On a night stop "and spent 4 hours ... here" goes
  const noteT = s => { let n = tx(s.note); if (!n) return '';
    if (/^\d{1,2}:\d{2}$/.test(s.t || '')) { const b = t2m(s.t); n = n.replace(/((?:arriv\w*|got there|reached|tiba|sampai|datang)[^.:;\d]{0,30}?)(\d{1,2})([:.])(\d{2})\b/gi, (m, a, h, sep, mm) => Math.abs(+h * 60 + +mm - b) <= 5 ? a + (h.length === 1 ? s.t.replace(/^0/, '') : s.t).replace(':', sep) : m); }
    if (night(s)) n = n.replace(/,?\s*(?:and\s+)?spent\s+(?:around\s+|about\s+)?(?=\d)(?:\d+\s*(?:hours?|hrs?|h)\b\s*(?:and\s+)?)?(?:\d+\s*(?:minutes?|mins?)\b)?\s*here/gi, '')
      .replace(/,?\s*(?:dan\s+)?menghabiskan\s+(?:sekitar\s+)?(?=\d)(?:\d+\s*jam\s*(?:dan\s+)?)?(?:\d+\s*menit)?\s*di\s+sini/gi, '').replace(/\s+([.,;])/g, '$1');
    return n; };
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
    const d = dlg(box(t('adjAdd'), `<h2>${rich(t('adjAddT'))}</h2><p>${t('adjAddP')}</p><div class="adl">${list.map(({ p, k }, i) => `<button class="adi" data-ai="${i}">${IMG[p.img] ? pic(p.img, 'thumb', '', true, 'pos') : '<span class="noimg"></span>'}<span><b>${esc(p.name)}</b><small>${esc(tx(p.cat))}${k != null ? ` · ± ${Math.round(k)} km ${t('adjFrom')}` : ''}${p.tix ? ` · ${t('tix')} ${tixT(p.tix)}` : ''}</small></span>${ic('right')}</button>`).join('') || `<p>${t('adjNone')}</p>`}</div>`));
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
    return `<div class="wrap">${IMG[x.cover] ? `<div class="tcv">${pic(x.cover, '(max-width:1280px) 100vw, 1200px', '', false)}</div>` : ''}<div class="rg"><div class="rl">${ISPLAN ? `<div class="kick plk">${ic('route')} ${t('plK')}</div>` : ISPACK ? `<div class="kick plk pk">${ic('route')} ${t('pkK')}</div>` : st.k2}<h1 id="trip-h" tabindex="-1">${rich(tx(x.title))}</h1>${ISPLAN ? `<p class="pln">${t('plLead')}</p>` : tx(x.sub) ? `<p>${esc(tx(x.sub))}</p>` : ''}${ISPACK ? `<p class="pln pk">${t('pkNote')}</p>` : ''}
      ${nT > 1 ? `<nav class="tnav" aria-label="${t('pickT')}"><a class="tnb" data-step="-1" href="${tHref(pv.slug)}" aria-label="${esc(`${t('prevT')}: ${tx(pv.title)}`)}" title="${t('prevT')}">${ic('left')}</a><span>${ti + 1} ${t('ofN')} ${nT}</span><a class="tnb" data-step="1" href="${tHref(nx.slug)}" aria-label="${esc(`${t('nextT')}: ${tx(nx.title)}`)}" title="${t('nextT')}">${ic('right')}</a><a class="tlink" href="trips">${t('allT')} ${ic('right')}</a></nav>` : ''}
      <ul class="facts"><li>${ic('clock')} ${lenT(x)} · ${cnt(x.nstop, 'stop')}</li>${x.when ? `<li>${ic('cal')} ${when(x.when)}</li>` : ''}${x.km ? `<li>${ic('route')} ± ${Math.round(x.km)} km</li>` : ''}</ul>${shareH(tx(x0.title).replace(/\*/g, ''))}${adjBar(x0, x)}
      ${pins.length ? `<div class="map" id="map">${!on && x.plan.some(y => y.road) ? `<label class="mopt"><input type="checkbox" id="mroad" ${st.road ? 'checked' : ''}> ${t('mapRd')}</label>` : ''}</div><p class="fine" id="mapn" style="margin-top:8px">${t('mapN')}</p>` : ''}</div>
      <div><h2 class="sr">${t('itin')}</h2>${multi ? `<div class="tabs" role="tablist" aria-label="${t('days')}">${x.plan.map((y, i) => `<button role="tab" id="dt${i}" aria-controls="dpan" data-day="${i}" aria-selected="${i === st.day}" tabindex="${i === st.day ? 0 : -1}"><b>${t('dayN')} ${i + 1}</b><small>${esc([...new Set(y.stops.filter(s => !s.edge).map(s => s.name))].join(' · '))}</small></button>`).join('')}</div>` : ''}
        <div id="dpan" class="dpan"${multi ? ` role="tabpanel" aria-labelledby="dt${st.day}" tabindex="0"` : ''}><ol class="tl ${all.some(s => s.t) ? '' : 'notime'}${ISPLAN ? ' pl' : ''}">${x.plan[st.day].stops.map(stopE).join('')}</ol>${st.edit ? adjFoot(x0, x) : ''}</div></div></div>
      ${shots.length ? `<div class="gal">${shots.map((m, i) => `<button data-lb="${m}"><span class="sr">${t('photo')}:</span>${pic(m, 'gal', phAlt(x, m, i))}</button>`).join('')}</div>` : ''}</div>`;
  }
  // two "Fuel" lines say nothing: each gets its day (from the build; older content: by order when there is one per day), else "1 / 2"
  const bWhere = (x, items) => { const key = i => tx(i.label) + '|' + (i.loc || ''), n = {}, k = {}, days = x.plan.length; items.forEach(i => { n[key(i)] = (n[key(i)] || 0) + 1; });
    return items.map(i => { if (i.loc) return i.loc; const g = key(i); if (+i.day > 0 && days > 1) return `${t('dayN')} ${+i.day}`; if (n[g] < 2) return ''; k[g] = (k[g] || 0) + 1;
      return days > 1 && n[g] === days ? `${t('dayN')} ${k[g]}` : `${k[g]} / ${n[g]}`; }); };
  function budgetH() {
    const x = view(byId[st.trip]), c0 = x?.cost; if (HT.s !== st.trip) { htReset(); HT.s = st.trip; } const c = htCost(c0); if (!c) return ''; const one = st.per === 'one' && c.people > 1, v = i => one ? i.pp : i.amount, tot = one ? c.pp : c.total;
    return `<div class="wrap bg"><div>${st.k3}<h2>${rich(t('bT'))}</h2><p>${t(x.kind === 'plan' ? 'bPp' : 'bP')}</p>${x.adj ? `<p class="adn">${ic('route')} ${t('adjBud')}</p>` : ''}<hr>${htH(c0, c)}<div class="kick">${t('est')} · ${cnt(one ? 1 : c.people, 'ppl')}</div><p class="big">${rp(tot)}</p><p class="fine">${t(x.kind === 'plan' ? 'bFp' : 'bF')}</p>${htF(c0, c)}</div>
      <div class="bt"><div class="bt-h"><h3>${esc(tx(x.title))}</h3>${c.people > 1 ? `<div class="sg" role="group"><button data-per="grp" aria-pressed="${!one}">${t('grp')}</button><button data-per="one" aria-pressed="${one}">${t('one')}</button></div>` : ''}</div>
      <dl>${(w => c.items.map((i, j) => `<div><dt>${esc(tx(i.label))}${w[j] ? `<small>${esc(w[j])}</small>` : ''}</dt><dd>${rp(v(i))}</dd></div>`).join(''))(bWhere(x, c.items))}<div class="tot"><dt>${t('tot')}</dt><dd>${rp(tot)}</dd></div></dl></div></div>`;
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
  const endH = () => { const x0 = byId[st.trip], n = trips.length; if (!x0) return ''; const nx = n > 1 ? trips[(trips.indexOf(x0) + 1) % n] : null;
    return `<div class="wrap tend-in">${nx ? `<a class="tnx" href="${tHref(nx.slug)}" data-dir="1">${pic(nx.cover, '(max-width:520px) 88px, 132px', '')}<span><span class="kick">${t('nextT')}</span><b>${esc(tx(nx.title).replace(/\*/g, ''))}</b><small>${lenT(nx)}${nx.places.length ? ' · ' + esc(nx.places.slice(0, 4).join(' · ')) : ''}</small></span>${ic('right')}</a>` : ''}<a class="btn" href="trips">${t('seeAll')} · ${n} ${ic('right')}</a>${followH()}</div>`; };
  /* ===== a page of its own for every place (123): place?t=<slug>, static copy place/<slug>/. Photos, note, ticket, the hours the footage was really taken,
     what the trips said about it, a map point and the places closest to it. Content published before that has no slug: the sheet (placeDlg) opens instead */
  const kmT = k => k < 1 ? '< 1 km' : `± ${Math.round(k)} km`, hh = h => en() ? `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}` : String(h).padStart(2, '0') + '.00';
  // every photo on the page taken at this place: its cover, the footage wall, the trips
  const plShots = p => { const seen = new Set(), a = []; [p.img, ...arr(p.ph), ...reel.filter(r => r.name === p.name).map(r => r.m), ...trips.flatMap(x => x.plan.flatMap(d => d.stops.filter(s => s.name === p.name).map(s => s.img)))].forEach(m => { if (m && IMG[m] && !seen.has(m)) { seen.add(m); a.push({ m, cap: p.name }); } }); return a; };
  const said = p => { const seen = new Set([tx(p.note).trim()]); return trips.filter(x => kd(x) === 'done').flatMap(x => x.plan.flatMap(d => d.stops.filter(s => !s.edge && s.name === p.name).map(s => ({ x, n: noteT(s).trim() })))).filter(q => q.n && !seen.has(q.n) && seen.add(q.n)); };
  const nearP = p => p.lat == null ? [] : arr(D.places).filter(q => q !== p && q.slug && q.lat != null).map(q => ({ q, k: kmB(p, q) * ROADF })).sort((a, b) => a.k - b.k).slice(0, 3);
  // p.hrs = { h: 16 numbers for 05.00-20.00, 100 = the busiest hour, n: visits }. The hours you recommend (tips) are drawn in the warm colour
  const hrsH = p => { const H = arr(p.hrs?.h).map(Number); if (H.length !== 16 || !H.some(v => v > 0)) return ''; const W_ = arr(p.tips).map(q => [t2m(q.from), t2m(q.to) ?? (t2m(q.from) + 60)]).filter(w => w[0] != null), rec = h => W_.some(([a, b]) => h * 60 < b && h * 60 + 60 > a);
    const runs = []; for (let i = 0; i < 16; i++) if (H[i] >= 60) { let j = i; while (j < 15 && H[j + 1] >= 60) j++; runs.push({ i, j, s: H.slice(i, j + 1).reduce((x, y) => x + y, 0) }); i = j; } // up to two busy stretches: a sunrise and a sunset place has both
    const span = runs.sort((x, y) => y.s - x.s).slice(0, 2).sort((x, y) => x.i - y.i).map(r => `${hh(r.i + 5)}–${hh(r.j + 6)}`).join(en() ? ' and ' : ' dan '), line = t('hrMost').replace('{h}', span);
    return `<figure class="hrs"><figcaption><h2>${rich(t('hrT'))}</h2><p>${esc(line)}</p></figcaption><div class="hrs-b" role="img" aria-label="${esc(line)}">${H.map((v, i) => `<i class="${rec(i + 5) ? 'rec' : ''}" style="--v:${Math.max(v, v ? 6 : 1.5)}%"></i>`).join('')}</div><div class="hrs-x" aria-hidden="true">${[5, 8, 11, 14, 17, 20].map(h => `<span style="--c:${h - 4}">${hh(h)}</span>`).join('')}</div>
      ${W_.length ? `<p class="hrs-k"><span class="rec">${t('hrRec')}</span><span>${t('hrAll')}</span></p>` : ''}<p class="fine">${t('hrP').replace('{n}', +p.hrs.n >= 10 ? '10+' : +p.hrs.n || '')}</p></figure>`; };
  // absolute addresses for sharing: the site root comes from the canonical the server wrote, so a copy opened from anywhere shares the right one
  const relOf = () => PAGE === 'trips' ? 'trips' : PAGE === 'trip' && byId[st.trip] ? tHref(byId[st.trip].slug) : PAGE === 'place' && st.place ? pHref(st.place) : '';
  const shareH = nm => { const u = SROOT + relOf(); return `<div class="shr"><a class="tlink" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(nm + ' · ' + (D.brand || 'EXPLORE-IN') + '\n' + u)}">${ic('wa')} ${t('shWa')}</a><button class="tlink" data-cpy="${esc(u)}">${ic('link')} <span aria-live="polite">${t('shCp')}</span></button></div>`; };
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-cpy]'); if (!b) return; const s = $('span', b), put = k => { s.textContent = t(k); setTimeout(() => { if (s.isConnected) s.textContent = t('shCp'); }, 2400); }; (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.cpy) : Promise.reject()).then(() => put('shOk'), () => put('shNo')); });
  const followH = () => { const L_ = arr(D.links); return L_.length ? `<div class="flw"><div><h2>${rich(t('flT'))}</h2><p>${t('flP')}</p></div><div class="flw-a">${L_.map(u => `<a class="btn light" href="${esc(u.url)}" target="_blank" rel="noopener noreferrer">${esc(u.name)} ${ic('arr')}</a>`).join('')}</div></div>` : ''; };
  const plPageH = () => { const p = findP(st.place), T = tripsAt(p), Q = said(p), N = nearP(p), P_ = plShots(p), H = hrsH(p), G = p.lat != null;
    const cov = IMG[p.img] ? `<div class="tcv">${pic(p.img, '(max-width:860px) 100vw, 600px', '', false)}</div>` : '', GP = P_.map((y, i) => ({ y, i })).filter(z => z.y.m !== p.img).slice(0, 12);
    return `<section class="s tpage plp"><div class="wrap"><div class="rg ${cov ? '' : 'one'}"><div><div class="kick">${[esc(tx(p.cat)), esc(p.area || '')].filter(Boolean).join(' · ')}</div><h1 id="pl-h" tabindex="-1">${esc(p.name)}</h1>${tx(p.note) ? `<p class="pl-n">${esc(tx(p.note))}</p>` : ''}
      ${prfT(p)}${p.tix || arr(p.tips).length ? `<div class="meta">${p.tix ? `<span>${ic('tick')} ${t('tix')} ${tixT(p.tix)}</span>` : ''}${tipT(p.tips)}</div>` : ''}${shareH(p.name + ', Lombok')}${cmOk() ? `<button type="button" class="tlink cm-o" id="cmp">${ic('ok')} ${t('cmW')}</button>` : ''}
      ${H}</div>${cov}</div>
      ${jamH(p)}
      ${GP.length ? `<div class="gal plg">${GP.map(({ y, i }, k) => `<button data-pk="${i}"><span class="sr">${t('photo')}:</span>${pic(y.m, 'gal', `${p.name}, ${t('ph')} ${k + 1}`)}</button>`).join('')}</div>` : ''}
      ${Q.length ? `<div class="plt sayd"><h2>${rich(t('plSay'))}</h2>${Q.slice(0, 4).map(q => `<blockquote><p>${esc(q.n)}</p><a href="${tHref(q.x.slug)}">${esc(tx(q.x.title).replace(/\*/g, ''))}${q.x.when ? ' · ' + when(q.x.when) : ''} ${ic('right')}</a></blockquote>`).join('')}</div>` : ''}
      ${T.length ? `<div class="plt"><h2>${t('pTrips')}</h2><div class="plt-l">${T.slice(0, 4).map(x => `<a class="tnx" href="${tHref(x.slug)}">${pic(x.cover, '(max-width:520px) 88px, 132px', '')}<span><span class="kick">${lenT(x)}</span><b>${esc(tx(x.title).replace(/\*/g, ''))}</b><small>${esc(x.places.slice(0, 4).join(' · '))}</small></span>${ic('right')}</a>`).join('')}</div></div>` : ''}
      ${G ? `<div class="plt"><h2>${t(N.length ? 'plNear' : 'plMap')}</h2><div class="plnr"><div><div class="map" id="map"></div><p class="plm"><a class="tlink" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}" target="_blank" rel="noopener noreferrer">${ic('pin')} ${t('plGm')}</a></p></div><div class="plt-l">${N.map(({ q, k }) => `<a class="tnx" href="${pHref(q.slug)}">${pic(q.img, '(max-width:520px) 88px, 132px', '')}<span><span class="kick">${esc(tx(q.cat))}</span><b>${esc(q.name)}</b><small>${kmT(k)}</small></span>${ic('right')}</a>`).join('')}</div></div></div>` : ''}
      ${followH()}<div class="plt-e"><a class="tlink" href="./#places">${ic('left')} ${t('allP')}</a><a class="btn" href="trips">${t('seeAll')} · ${trips.length} ${ic('right')}</a></div></div></section>`; };
  const wirePl = () => { const p = findP(st.place), P_ = plShots(p); $$('[data-pk]').forEach(b => b.onclick = () => light(+b.dataset.pk, P_, b)); wireJam(p); if ($('#cmp')) $('#cmp').onclick = () => compare(p); plMap(p); };
  async function plMap(p) { map?.remove(); map = null; const el = $('#map'); if (!el || p.lat == null) return; try { await lib(); } catch { el.textContent = t('mapOff'); return; } if (el !== $('#map') || map) return;
    map = L.map(el, { scrollWheelZoom: false, fadeAnimation: false }).setView([p.lat, p.lon], 11); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: '&copy; OpenStreetMap' }).addTo(map);
    mapRO?.disconnect(); mapRO = new ResizeObserver(() => map?.invalidateSize()); mapRO.observe(el);
    const pin = (q, c, z) => L.marker([q.lat, q.lon], { icon: L.divIcon({ className: '', html: `<div class="pin ${c}"></div>`, iconSize: [28, 28], iconAnchor: [14, 14] }), title: q.name, alt: q.name, zIndexOffset: z }).bindTooltip(esc(q.name)).addTo(map);
    nearP(p).forEach(({ q }) => pin(q, 'nr', 0).on('click', () => toPage(pHref(q.slug)))); pin(p, '', 500); }
  const drawEnd = () => { const e = $('#tend'); if (e) e.innerHTML = endH(); };
  const drawBudget = () => { const b = $('#budget'); if (b) { b.innerHTML = budgetH(); b.hidden = !b.innerHTML; wireHt(view(byId[st.trip])?.cost); } };
  // anim = the trip or day really changed: the timeline draws itself in. Edits, language and the per-person switch redraw quietly
  const drawTrip = anim => { const el = $('#trip'); if (!el) return; try { el.innerHTML = tripH(); drawBudget(); drawEnd(); wire(); if (anim) lineIn(el); drawMap(); setTitle(); } catch (e) { fail(e); } };
  const setTitle = () => { const b = D.brand || 'EXPLORE-IN', y = byId[st.trip];
    document.title = `${PAGE === 'trips' ? t('ttlA') : PAGE === 'place' ? (st.miss ? t('nfPlTtl') : t('plTtl').replace('{n}', findP(st.place).name)) : PAGE === 'trip' ? (st.miss ? t(NF ? 'pnfTtl' : 'nfTtl') : y ? tx(y.title).replace(/\*/g, '') : t('ttl')) : t('ttl')} · ${b}`; // "<Page> · EXPLORE-IN", same as the server
    // a trip swapped in place: its canonical and link address follow (the site root comes from the canonical the server wrote)
    const cl = $('link[rel=canonical]'); if (cl && !st.miss) { const u = SROOT + relOf(); cl.href = u; $('meta[property="og:url"]')?.setAttribute('content', u); if (ST) $('.skip')?.setAttribute('href', relOf() + '#main'); } };
  const go = id => document.getElementById(id)?.scrollIntoView();
  // view transition (crossfade + slide in the direction you went) when the browser has them and motion is welcome
  let drawn = false, quiet = false;
  const vt = (fn, kind = 'fade') => { if (!document.startViewTransition || still() || !drawn) { fn(); return; }
    const h = document.documentElement; h.dataset.vt = kind; const v = document.startViewTransition(() => { try { fn(); } catch (e) { fail(e); } });
    v.finished.catch(() => { }).finally(() => { if (h.dataset.vt === kind) delete h.dataset.vt; }); };
  // a trip has its own page: from anywhere else, go there; on that page, swap the trip in place and add a history entry (Back returns to it)
  const openTrip = (s, push = true, dir = 0, focusSel = '#trip-h') => { const y = findT(s); if (!y) return; if (PAGE !== 'trip') { toPage(tHref(y.slug)); return; }
    if (y.slug === st.trip) { refocus(focusSel); return; }
    if (push) history.pushState({ t: y.slug }, '', tHref(y.slug));
    vt(() => { st.trip = y.slug; st.day = 0; st.edit = false; drawTrip(true); scrollTo({ top: 0, behavior: 'instant' }); refocus(focusSel, '#trip-h'); }, dir < 0 ? 'prev' : dir > 0 ? 'next' : 'fade'); };
  // on the trip page, links to other trips swap in place (a plain click only: new tab, copy link etc. keep working)
  document.addEventListener('click', e => { if (PAGE !== 'trip' || st.miss || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href^="trip?t="], a[href^="trip/"]'); if (!a) return; const s = slugIn(a.getAttribute('href'));
    if (!s || !findT(s)) return; e.preventDefault(); const dir = +a.dataset.step || +a.dataset.dir || 0; openTrip(s, true, dir, a.dataset.step ? `[data-step="${dir}"]` : '#trip-h'); });
  // going between home, "trips" and a trip without loading the page again, so one photo can stay and grow into its new place (view transition).
  // The address, Back, new tab and copy link work as before; without view transitions or with reduced motion the page simply changes
  const pageOf = h => { try { const u = new URL(h, document.baseURI); if (!u.href.startsWith(ROOT)) return null; const p = u.pathname.slice(new URL(ROOT).pathname.length), g = slugIn(u.href);
    return /^(index\.html)?$/.test(p) ? { k: 'home', hash: u.hash } : /^place(\.html)?\/?$/.test(p) || plSlug(u.pathname) ? { k: 'place', s: findP(g)?.slug } : /^trips(\.html)?\/?$/.test(p) ? { k: 'trips' } : /^trip(\.html)?\/?$/.test(p) || pathSlug(u.pathname) ? { k: 'trip', s: g ? findT(g)?.slug : trips[0]?.slug } : null; } catch { return null; } };
  const seen_ = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.bottom > 80 && r.top < innerHeight - 20 ? e : null; };
  const ready = im => im ? Promise.race([im.decode().catch(() => { }), new Promise(r => setTimeout(r, 250))]) : null;
  // from = the element that leaves, to() = draws the new state and returns the element it becomes
  const morph = (from, to, kind) => { if (!document.startViewTransition || still()) { to(); return; }
    const h = document.documentElement; h.dataset.vt = kind; if (from) from.style.viewTransitionName = 'ph-go'; let el = null; const fi = from && (from.matches('img') ? from : $('img', from)), small = fi && fi.naturalWidth ? fi.currentSrc : '';
    const v = document.startViewTransition(async () => { try { if (from) from.style.viewTransitionName = ''; el = to(); dispatchEvent(new Event('ei-crop')); if (from && el) { const im = el.matches('img') ? el : $('img', el); if (im && small && !im.complete) { im.dataset.ld = '1'; const c = getComputedStyle(im); im.style.background = `url("${small}") ${c.objectPosition} / ${c.objectFit === 'contain' ? 'contain' : 'cover'} no-repeat`; im.addEventListener('load', () => { im.style.background = ''; }, { once: true }); } await ready(im); el.style.viewTransitionName = 'ph-go'; } } catch (e) { fail(e); } });
    v.finished.catch(() => { }).finally(() => { if (el) el.style.viewTransitionName = ''; if (h.dataset.vt === kind) delete h.dataset.vt; }); };
  const showPage = (g, from, y = 0, back = '') => morph(from, () => { $$('dialog[open]').forEach(d => { d.dataset.keep = 1; d.close(); }); map?.remove(); map = null;
    PAGE = g.k; H0 = PAGE === 'home' ? '' : './'; if (g.k === 'trip') { st.trip = g.s; st.day = 0; } if (g.k === 'place') st.place = g.s; st.edit = false; drawPage();
    scrollTo({ top: y, behavior: 'instant' }); if (g.hash && !y) document.getElementById(g.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    if (g.k === 'trip' || g.k === 'place') { refocus(g.k === 'trip' ? '#trip-h' : '#pl-h'); return seen_($('.tcv')); }
    const c = back && $$('.tc').find(c => slugIn($('.tc-pa', c)?.getAttribute('href')) === back && seen_($('.tc-p', c))); (c ? $('.btn', c) : $('#main'))?.focus({ preventScroll: true }); return c ? $('.tc-p', c) : null; }, 'page');
  function toPage(href, a) { const g = pageOf(href); if (st.miss || !g || (g.k === 'trip' || g.k === 'place') && !g.s) { location.href = href; return; }
    if (ST && !$('base')) document.head.prepend(Object.assign(document.createElement('base'), { href: ROOT }));   // the static copy keeps each trip in a folder: addresses stay relative to the site root
    const url = new URL(href, document.baseURI).href, c = a?.closest('.tc'), cd = a?.closest('.cd'), old = PAGE === 'trip' ? st.trip : '';
    history.replaceState({ ...history.state, y: scrollY }, ''); history.scrollRestoration = 'manual'; history.pushState({}, '', url); history.scrollRestoration = 'auto';   // coming back, showPage sets the place itself
    showPage(g, seen_(PAGE === 'trip' ? $('.tcv') : c ? $('.tc-p', c) : cd ? $('.cd-p', cd) : a && ($('img', a) || $('img', a.closest('.sl') || a))), 0, old); }
  document.addEventListener('click', e => { if (st.miss || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]'); if (!a || a.target || a.hasAttribute('download') || a.getAttribute('href').startsWith('#')) return; const g = pageOf(a.getAttribute('href'));
    if (!g || g.k === PAGE && g.k !== 'place' || (g.k === 'trip' || g.k === 'place') && !g.s) return; e.preventDefault(); toPage(a.getAttribute('href'), a); });
  addEventListener('popstate', e => { const g = pageOf(location.href); if (!g || st.miss || g.k === PAGE && !(g.k === 'place' && g.s !== st.place)) return; if ((g.k === 'trip' || g.k === 'place') && !g.s) { location.reload(); return; }
    e.stopImmediatePropagation(); showPage(g, PAGE === 'trip' ? seen_($('.tcv')) : null, e.state?.y || 0, PAGE === 'trip' ? st.trip : ''); });
  addEventListener('popstate', () => { if (PAGE !== 'trip' || st.miss) return; const s = new URLSearchParams(location.search).get('t') || pathSlug(), y = s ? findT(s) : trips[0];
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
  const rowT = (x, extra = '') => `<div class="sl">${pic(x.cover, 'thumb', '', true, 'pos')}<a class="o" href="${tHref(x.slug)}">${esc(tx(x.title))}</a>${extra}</div>`;
  const onRows = d => $$('a.o', d).forEach(a => a.onclick = e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; d.dataset.keep = 1; d.close(); });
  // full-screen photos: of the open trip (m = photo id) or of the footage wall (list = [{m, cap}]). The frame stays, only the photo swaps (from the side you went)
  function light(m, list, from) { const im = seen_(from && $('img', from)); if (im) { morph(im, () => { light(m, list); return $('dialog.lb[open] .lb-st img'); }, 'ph'); return; }
    let a = list; const x = byId[st.trip];
    if (!a) { const seen = new Set(); a = []; x.plan.forEach(d => d.stops.forEach(s => { if (IMG[s.img] && !seen.has(s.img)) { seen.add(s.img); a.push({ m: s.img, cap: s.name || '' }); } }));
      x.photos.forEach((y, n) => { if (IMG[y] && !seen.has(y)) { seen.add(y); a.push({ m: y, cap: CAP[y] || '', alt: phAlt(x, y, n) }); } }); }
    if (!a.length) return; let i = Math.max(0, list ? m : a.findIndex(y => y.m === m)), x0 = null;
    const d = dlg(`<div class="lb-st"></div><button class="x" data-x aria-label="${t('close')}">${ic('x')}</button>${a.length > 1 ? `<button class="a" aria-label="${t('pv')}">${ic('left')}</button><button class="z" aria-label="${t('nx')}">${ic('right')}</button>` : ''}<p class="lb-c" aria-live="polite" aria-atomic="true"></p>`, 'lb', t('lbN'));
    const stg = $('.lb-st', d), capE = $('.lb-c', d);
    const draw = k => { const y = a[i]; stg.className = 'lb-st' + (k ? k > 0 ? ' swap-next' : ' swap-prev' : ''); stg.innerHTML = pic(y.m, '100vw', y.alt || y.cap || `${t('ph')} ${i + 1}`, 'hi', 'full');
      capE.innerHTML = `${y.cap ? `<b>${esc(y.cap)}</b> · ` : ''}${i + 1} / ${a.length}${y.pl ? ` <button class="lb-go" data-pgo>${t('pGo')} ${ic('right')}</button>` : ''}`;
      const g = $('[data-pgo]', capE); if (g) g.onclick = () => { const p = y.pl; d.dataset.keep = 1; shut(d); setTimeout(() => p.slug ? toPage(pHref(p.slug)) : placeDlg(p), motionMs(230)); }; };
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
    $$('[data-open]').forEach(b => b.onclick = () => openTrip(b.dataset.open)); $$('[data-save]').forEach(b => b.onclick = () => { toggle(b.dataset.save); pop(b); }); $$('[data-lb]').forEach(b => b.onclick = () => light(b.dataset.lb, null, b));
    $$('[data-reel]').forEach(b => b.onclick = () => light(+b.dataset.reel, reelL(), b));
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
  const CFN = () => 1; // the coverflow moved to Places (27 Dec), where every card carries information; the footage band opens with one big photo, then the wall
  const reelN = () => { const a = reel.length - CFN(), n = Math.min(nReel, a); return n >= 5 ? n - n % 5 : n; };
  /* ===== places: "Sorot" = a coverflow with an information panel beside it (under it on a phone), "Lihat semua" = the whole grid; kinds of place filter both.
     It moves only when you move it (arrows, keys, swipe, the bar): the panel holds text to read, so nothing turns by itself.
     The photo in the middle opens that place's photos; a card of the grid opens into a sheet with everything about the place.
     A footage photo of a place that is on the page gets "See this place" in the photo viewer. Kinds are keyed by their Indonesian name (same in both languages) */
  const placeBy = Object.fromEntries(arr(D.places).map(p => [p.name, p]));
  const reelL = () => reel.map(r => ({ m: r.m, cap: rcap(r), pl: placeBy[r.name] }));
  const pad2 = k => String(k).padStart(2, '0'), catK = p => String(p.cat?.id ?? p.cat ?? '');
  const pCats = () => { const m = new Map(); arr(D.places).forEach(p => { const k = catK(p); if (k && !m.has(k)) m.set(k, tx(p.cat)); }); return [...m]; };
  const pList = () => arr(D.places).filter(p => !st.pcat || catK(p) === st.pcat);
  const tripsAt = p => trips.filter(x => x.places.includes(p.name));
  const shotsOf = p => { const seen = new Set(), a = []; [p.img, ...reel.filter(r => r.name === p.name).map(r => r.m)].forEach(m => { if (m && IMG[m] && !seen.has(m)) { seen.add(m); a.push({ m, cap: p.name }); } }); return a; };
  // "Been there myself": nights slept, a meal, or how often, as confirmed in the CMS
  const prfT = p => { const r = p.prf; if (!r || typeof r !== 'object') return ''; const a = [+r.n ? (+r.n >= 5 ? cnt(5, 'prN').replace('5', '5+') : cnt(+r.n, 'prN')) : '', r.s ? t('prS') : '', r.f ? t('prF') : '', r.v ? t('prV') : '', +r.d ? (+r.d >= 10 ? cnt(10, 'prD').replace('10', '10+') : cnt(+r.d, 'prD')) : ''].filter(Boolean);
    return a.length ? `<div class="prf">${ic('ok')}<span><b>${t('prf')}</b> ${a.join(' · ')}</span></div>` : ''; };
  const pInfo = (p, h = 'h3', pos = '', kind = '') => {   // kind = the section's own heading: not said twice
    const T = tripsAt(p), n = shotsOf(p).length;
    return `<div class="kick">${[tx(p.cat) === kind ? '' : esc(tx(p.cat)), esc(p.area || ''), pos].filter(Boolean).join(' · ')}</div><${h} class="pf-h">${esc(p.name)}</${h}>${tx(p.note) ? `<p class="pf-n">${esc(tx(p.note))}</p>` : ''}
      ${prfT(p)}${p.tix || arr(p.tips).length ? `<div class="meta">${p.tix ? `<span>${ic('tick')} ${t('tix')} ${tixT(p.tix)}</span>` : ''}${tipT(p.tips)}</div>` : ''}
      ${T.length ? `<div class="pf-tr"><b>${t('pTrips')}</b>${T.slice(0, 4).map(x => `<a href="${tHref(x.slug)}">${esc(tx(x.title))} ${ic('right')}</a>`).join('')}</div>` : ''}
      ${p.slug ? `<a class="tlink pf-go" href="${pHref(p.slug)}"><span>${t('plOpen')}</span> ${ic('right')}</a>` : ''}${n ? `<button class="tlink pf-ph" data-pph>${ic('cam')} ${t('pPh')} · ${n}</button>` : ''}`; };
  // the sheet a card opens into: its photo grows into the sheet's photo (view transition) where the browser has them and motion is welcome
  const placeDlg = (p, from) => { const open = () => { const P_ = shotsOf(p);
      const d = dlg(box(esc(t('sPlaces')), `<div class="pd-p">${pic(p.img, '(max-width:760px) 100vw, 720px', p.name, false)}</div>${pInfo(p, 'h2')}${P_.length > 1 ? `<div class="pd-s">${P_.slice(0, 10).map((y, k) => `<button data-pk="${k}"><span class="sr">${t('photo')} ${k + 1}</span>${pic(y.m, 'thumb', '')}</button>`).join('')}</div>` : ''}`), 'pd');
      $$('[data-pk]', d).forEach(b => b.onclick = () => light(+b.dataset.pk, P_)); const ph = $('[data-pph]', d); if (ph) ph.onclick = () => light(0, P_);
      $$('.pf-tr a', d).forEach(a => a.onclick = e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; d.dataset.keep = 1; d.close(); }); return d; };
    const im = from && $('img', from);
    if (!im || !document.startViewTransition || still()) { open(); return; }
    im.style.viewTransitionName = 'pd-ph'; const v = document.startViewTransition(() => { im.style.viewTransitionName = ''; const di = $('.pd-p img', open()); if (di) di.style.viewTransitionName = 'pd-ph'; });
    v.finished.catch(() => { }).finally(() => $$('.pd-p img').forEach(x => { x.style.viewTransitionName = ''; })); };
  /* groups of kinds for the Sorot view: beaches on their own, then nature, then stays and food; always these three, however many places each kind has. The order inside a group = your order */
  const STOPK = ['Penginapan', 'Makan & ngopi', 'Oleh-oleh', 'Hotel & Resort', 'Resto & Cafe'];
  const pGroups = () => { const P = arr(D.places), by = new Map(); P.forEach(p => { const k = catK(p); by.set(k, (by.get(k) || 0) + 1); });
    const own = [...by.keys()].filter(k => k === 'Pantai'), mk = (id, ks, name) => { if (!ks.length) return null; const L = P.filter(p => ks.includes(catK(p))); return { id, L, stop: ks.every(k => STOPK.includes(k)), name: ks.length === 1 ? tx(L[0].cat) : name }; };
    const rest = [...by.keys()].filter(k => !own.includes(k));
    return [...own.map(k => mk(k, [k])), mk('nat', rest.filter(k => !STOPK.includes(k)), t('gNat')), mk('stop', rest.filter(k => STOPK.includes(k)), t('gStop'))].filter(Boolean)
      .sort((x, y) => x.stop - y.stop || (y.id === 'Pantai') - (x.id === 'Pantai') || y.L.length - x.L.length); };
  const pfGrouped = () => !st.pcat && pGroups().length > 1;
  // g = the group (several coverflows on the page) or nothing (one coverflow); every id is per group
  const pfH = (L, g, i = 0) => { const id = g ? 'pf-' + i : 'pf';
    return `<div class="cf pf ${g && i % 2 ? 'pf-r' : ''}" id="${id}" data-g="${g ? esc(g.id) : ''}" role="group" aria-roledescription="carousel" ${g ? `aria-labelledby="${id}-h"` : `aria-label="${t('pfL')}"`}><div class="cf-bg" aria-hidden="true"><i></i><i></i></div>
    <div class="pf-in"><div class="pf-sg"><div class="cf-st">${L.map((p, k) => `<button class="cf-c" data-cfi="${k}" tabindex="-1"><span class="sr">${t('pPh')}: ${esc(p.name)}</span>${pic(p.img, 'cf', '')}</button>`).join('')}</div>
      ${L.length > 1 ? `<button class="cf-a cf-pv" aria-label="${t('pfP')}">${ic('left')}</button><button class="cf-a cf-nx" aria-label="${t('pfN')}">${ic('right')}</button>
      <div class="cf-bar">${L.map((p, k) => `<button class="cf-d" data-cfd="${k}" aria-label="${k + 1} / ${L.length}: ${esc(p.name)}"><i></i></button>`).join('')}</div>` : ''}</div>
      <div class="pf-info">${g ? `<div class="pf-gh"><h3 id="${id}-h">${esc(g.name)}</h3><span>${cnt(L.length, 'nPl')}</span></div>` : ''}<div class="pf-txt"></div></div></div><p class="sr" aria-live="polite"></p></div>`; };
  const pfInit = (el, L, key = '', hd = 'h3') => { if (!el) return; const cs = $$('.cf-c', el), ds = $$('.cf-d', el), n = cs.length, bg = $$('.cf-bg i', el), box_ = $('.pf-txt', el), sr = $('p.sr[aria-live]', el), PK = st.pkx || (st.pkx = {});
    let a = Math.min(PK[key] || 0, n - 1), b = 0, x0 = null, drag = false, tm = 0; if (!n) return;
    const go = (k, user) => { a = (k + n) % n; PK[key] = a; const p = L[a];
      cs.forEach((c, i) => { let o = i - a; if (o > n / 2) o -= n; if (o < -n / 2) o += n; c.style.setProperty('--o', o); c.style.setProperty('--ao', Math.abs(o)); c.classList.toggle('on', !o); c.tabIndex = o ? -1 : 0; c.setAttribute('aria-hidden', o ? 'true' : 'false'); });
      ds.forEach((d, i) => { d.classList.toggle('on', i === a); d.classList.toggle('past', i < a); if (i === a) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      const g = IMG[p.img]; b ^= 1; bg[b].style.backgroundImage = g ? `url("isi/media/${g.s}")` : 'none'; bg[b].classList.add('on'); bg[b ^ 1].classList.remove('on');
      const put = () => { box_.innerHTML = pInfo(p, hd, n > 1 ? `${pad2(a + 1)} / ${pad2(n)}` : '', $('.pf-gh h3', el)?.textContent || ''); const ph = $('[data-pph]', box_); if (ph) ph.onclick = () => light(0, shotsOf(p)); box_.classList.remove('sw'); };
      clearTimeout(tm); if (!user || still()) put(); else { box_.classList.add('sw'); tm = setTimeout(put, 220); }
      if (user) sr.textContent = `${p.name}, ${a + 1} / ${n}`; };
    cs.forEach((c, i) => c.onclick = () => { if (drag) { drag = false; return; } i === a ? light(0, shotsOf(L[a]), c) : go(i, 1); });
    ds.forEach((d, i) => d.onclick = () => go(i, 1));
    if (n > 1) { $('.cf-pv', el).onclick = () => go(a - 1, 1); $('.cf-nx', el).onclick = () => go(a + 1, 1); }
    el.onkeydown = e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' || e.target.closest('.pf-info')) return; e.preventDefault(); go(a + (e.key === 'ArrowRight' ? 1 : -1), 1); if (e.target.matches('.cf-c')) cs[a].focus({ preventScroll: true }); else if (e.target.matches('.cf-d')) ds[a].focus({ preventScroll: true }); };
    const sg = $('.pf-sg', el); sg.onpointerdown = e => { x0 = e.clientX; drag = false; }; sg.onpointerup = e => { if (x0 != null && n > 1 && Math.abs(e.clientX - x0) > 40) { drag = true; go(a + (e.clientX < x0 ? 1 : -1), 1); setTimeout(() => { drag = false; }, 0); } x0 = null; };
    go(a, 0); };
  const reelH = () => { const S_ = D.stats || {}, f = reel[0], n = (v, k) => +v ? `<div>${ic(k[0])}<span><b data-n="${+v}">${Number(v).toLocaleString(loc())}</b><small>${t(k[1])}</small></span></div>` : '';
    const stats = `<div class="stats">${n(S_.ph, ['cam', 'stPh'])}${n(S_.vh, ['vid', 'stVid'])}${n(S_.pl, ['pin', 'stPl'])}${n(S_.dd, ['drone', 'stDr'])}</div>`;
    const head = CFN() > 1 ? `<div class="wrap"><div class="fg-t fg-h"><div>${st.kF}<h2>${rich(t('fT'))}</h2><p>${t('fP')}</p></div>${stats}</div></div>${cfH()}<div class="wrap">` // the big stage: header row, then the coverflow across the band
      : `<div class="wrap"><div class="fg"><div class="fg-t">${st.kF}<h2>${rich(t('fT'))}</h2><p>${t('fP')}</p>${stats}</div>
      <button class="fg-p" data-reel="0"><span class="sr">${t('photo')}:</span> ${pic(f.m, '55vw', '')}${badge(f)}<span class="cap"><b>${esc(f.name)}</b>${esc(tx(f.cat))}</span></button></div>`;
    return `${head}
      ${reel.length > CFN() ? `<div class="reel">${reel.slice(CFN(), CFN() + reelN()).map((r, i) => tileT(r, i + CFN(), i % 10 === 0 || i % 10 === 5 ? '(max-width:620px) 100vw, 50vw' : '(max-width:620px) 50vw, 25vw')).join('')}</div>${reel.length - CFN() - reelN() >= 5 ? `<div class="more"><button class="btn light" id="rmore">${t('more')} ${ic('right')}</button></div>` : ''}` : ''}</div>`; };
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
  { let q = 0; const para = !(window.CSS?.supports?.('animation-timeline: scroll()'));
    const sc = () => { q = 0; if (still()) return; const y = Math.min(scrollY, 1400), h = $('.hero');
      if (para) $('.hero-bg')?.style.setProperty('--py', Math.min(40, y * .045).toFixed(1) + 'px');
      if (h) h.style.setProperty('--hp', Math.min(1, y / 620).toFixed(3));
      if (para) $('.hero-wd')?.style.setProperty('--wy', (-y * .2).toFixed(1) + 'px'); };
    addEventListener('scroll', () => { if (!q && scrollY < 1500) q = requestAnimationFrame(sc); }, { passive: true }); }

  // layered opening: the sky line the build found in the opening photo (thousandths of its height, one per column). Used only when it looks like a
  // horizon (the middle of it between a quarter and four fifths down), with a short first word in the title to set on the sky
  const heroSky = m => { const k = IMG[m]?.sky; if (!Array.isArray(k) || k.length < 20 || k.some(v => !(v >= 0 && v <= 1000))) return null;
    const mid = k.slice(k.length * .2 | 0, k.length * .8 | 0).sort((a, b) => a - b)[k.length * .3 | 0]; return mid >= 250 && mid <= 800 ? k : null; };
  const heroWord = H => { const w = (String(tx(H.title)).replace(/<[^>]*>/g, ' ').match(/[\p{L}\p{N}]+/u) || [''])[0]; return w.length >= 3 && w.length <= 9 ? w : ''; };
  // places the front copy, the word and the left-hand words. Wide screens: words on the left (hl); phones and upright tablets: words on top (hp); the word must fit between the words
  // on the left and the horizon (80 px of it above the land at least), else the opening stays as before. Measured on draw, resize and when the fonts arrive
  const heroLayer = () => { const h = $('.hero[data-m]'); if (!h) return; const bg = $('.hero-bg', h), im = $('img:not(.hfg)', bg), fg = $('.hfg', bg), wl = $('.hero-wl', bg), wd = $('.hero-wd', bg), g = IMG[h.dataset.m], k = heroSky(h.dataset.m);
    const back = () => { h.classList.remove('hl', 'hp'); [im, fg].forEach(i => { if (i) i.style.height = i.style.marginTop = ''; }); if (im && 'op0' in im.dataset) { [im, fg].forEach(i => { i.style.objectPosition = im.dataset.op0; }); delete im.dataset.op0; } };   // the crop you chose again
    let ok = !!(im && fg && wl && wd && g && k) ; if (!ok) return back();
    const tall = innerWidth < 900 || innerWidth <= innerHeight * 1.05; h.classList.toggle('hl', !tall); h.classList.toggle('hp', tall); [im, fg].forEach(i => { i.style.height = i.style.marginTop = ''; });   // hp = phone and upright tablet
    if (!('op0' in im.dataset)) im.dataset.op0 = im.style.objectPosition;
    const n = k.length, cs = getComputedStyle(im);
    const z = parseFloat(cs.scale) || 1, to = parseFloat(cs.transformOrigin.split(' ')[1]) || 0, sy = y => im.offsetTop + to + (y - to) * z, ly = y => to + (y - im.offsetTop - to) / z;
    const mids = k.slice(n * .2 | 0, n * .8 | 0).sort((a, b) => a - b), mf = mids[mids.length >> 1] / 1000, lf = mids[mids.length * .85 | 0] / 1000;
    // the photo is moved up or down (your left / right stays) so the horizon sits about halfway between the words and the cards, whatever the screen's shape:
    // the land and you stay in view above the cards, the word gets the sky between
    const inn = $('.hero-in', h), tb = inn.offsetTop + inn.offsetHeight + 16, fan = $('.fan', h), ft = fan ? fan.offsetTop : h.offsetHeight - 120;
    if (ft - tb < (tall ? 100 : 130)) return back(); const want = tb + (ft - tb) * (tall ? .46 : .56);
    let px = parseFloat(String(im.dataset.op0 || cs.objectPosition).split(' ')[0]);
    // an upright screen shows the photo's full height, so there is nothing to move: it is drawn larger until the horizon can sit where it is wanted
    if (tall) { try { const c = JSON.parse(im.dataset.crs || '{}').phone; if (c) px = +c.x; } catch { }
      const H0 = Math.max((want + 48) / mf, (h.offsetHeight + 8 - want) / (1 - mf), im.clientWidth * g.h / g.w); [im, fg].forEach(i => { i.style.height = H0.toFixed(1) + 'px'; i.style.marginTop = (want - mf * H0).toFixed(1) + 'px'; }); }
    const W = im.clientWidth, Hh = im.clientHeight, s = Math.max(W / g.w, Hh / g.h), dw = g.w * s, dh = g.h * s;
    const py = dh > Hh + 1 ? Math.min(1, Math.max(0, (ly(want) - mf * dh) / (Hh - dh))) : .5; [im, fg].forEach(i => { i.style.objectPosition = (isNaN(px) ? 50 : px) + '% ' + (py * 100).toFixed(2) + '%'; });
    const ox = (W - dw) * (isNaN(px) ? .5 : px / 100), oy = (Hh - dh) * py, hz = sy(oy + mf * dh), low = sy(oy + lf * dh);
    fg.style.clipPath = 'polygon(' + [[ox, oy + dh], ...k.map((v, i) => [ox + (i + .5) / n * dw, oy + v / 1000 * dh]), [ox + dw, oy + dh]].map(([x, y]) => x.toFixed(1) + 'px ' + y.toFixed(1) + 'px').join(',') + ')';
    // the word: as wide as fits (a fifth of the screen high at most) and no taller than the sky it stands in
    let f = tall ? innerWidth * .3 : Math.min(innerWidth * .2, (hz - tb) / .5); wd.style.fontSize = f + 'px'; const rg = document.createRange(); rg.selectNodeContents(wd); const ww = rg.getBoundingClientRect().width; if (ww > innerWidth * .94) { f *= innerWidth * .94 / ww; wd.style.fontSize = f + 'px'; }
    const top = Math.max(hz - f * .62, tb); if (low - top < (tall ? Math.min(80, f * .4) : 80) || f < (tall ? 60 : 110)) return back();   // the part above the land: 80 px at least, less on a phone
    wd.style.top = top.toFixed(1) + 'px'; wl.style.clipPath = 'inset(0 0 ' + Math.max(0, bg.clientHeight - low).toFixed(1) + 'px 0)'; };   // the word rises; the line it hides under stays
  { let q2 = 0; const re = () => { if (!q2) q2 = requestAnimationFrame(() => { q2 = 0; heroLayer(); }); }; addEventListener('resize', re); document.fonts?.ready.then(re); }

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
  /* ===== (139) interactive parts. Everything comes from the published content: places visited, their real hours, trips and costs. Switched off in the dashboard = D.fxOff */
  const fx = k => !arr(D.fxOff).includes(k), PL_ = () => arr(D.places).filter(p => p.lat != null && p.slug), STAYK = /^(Penginapan|Hotel & Resort)$/, FOODK = /Makan|Resto/, pcat = p => p.cat?.id || String(p.cat || '');
  // public towns to start from; "my location" stays on the device
  const TOWNS = [['kuta', 'Kuta Mandalika', -8.8945, 116.2820], ['bil', 'Bandara Lombok (LOP)', -8.7610, 116.2730], ['mtr', 'Mataram', -8.5833, 116.1167], ['sgg', 'Senggigi', -8.4920, 116.0430], ['bgs', 'Pelabuhan Bangsal', -8.4010, 116.0870], ['lbr', 'Pelabuhan Lembar', -8.7290, 116.0730], ['slg', 'Selong', -8.6500, 116.5300], ['khy', 'Pelabuhan Kayangan', -8.4900, 116.6650], ['sbl', 'Sembalun Lawang', -8.3610, 116.5270]];
  const PN = { w: 'kuta', h: 5, s: 0, v: 'motor', i: 0, R: null, geo: null }, hAt = (p, m) => { const H = arr(p.hrs?.h).map(Number), i = Math.floor(m / 60) - 5; return H.length === 16 && i >= 0 && i < 16 ? H[i] / 100 : null; };
  const stayOf = p => Math.max(45, +p.st || (FOODK.test(pcat(p)) ? 60 : /terjun/i.test(pcat(p)) ? 90 : 75));
  function planR(o, T0, hrs, veh) { const kmh = veh === 'mobil' ? 35 : KMH, end = T0 + hrs * 60, leg = (a, b) => { const k = kmB(a, b) * ROADF; return { k, m: Math.round(k / kmh * 60) + 5 }; };
    const real = new Set(); trips.filter(x => kd(x) === 'done').forEach(x => x.plan.forEach(d => { const s = d.stops.filter(q => !q.edge); for (let i = 1; i < s.length; i++) real.add(s[i - 1].name + '|' + s[i].name); }));
    const C = PL_().filter(p => !STAYK.test(pcat(p))).map(p => ({ p, l: leg(o, p), st: stayOf(p) })).filter(c => c.l.m * 2 + Math.min(c.st, 45) <= hrs * 60).sort((a, b) => a.l.m - b.l.m).slice(0, 14), out = [];
    const go = (path, at, time, sc, km, drv) => { if (path.length) { const b = leg(at, o), T = time + b.m; if (T <= end) out.push({ path, back: T, km: km + b.k, sc: sc - (drv + b.m) / (hrs * 60) * 3.4 + Math.min(.6, (T - T0) / (hrs * 60) * .8) }); } if (path.length >= 4) return;
      for (const c of C) { if (path.some(q => q.p === c.p)) continue; const l = path.length ? leg(at, c.p) : c.l, a = time + l.m, food = FOODK.test(pcat(c.p)), dep = a + c.st; if (dep + leg(c.p, o).m > end || a < 300 || (food ? dep > 1290 || a < 420 : dep > 1140)) continue;
        const F = [hAt(c.p, a), hAt(c.p, a + 60 < dep ? a + 60 : dep)].filter(v => v != null), f = F.length ? Math.max(...F) : null, same = path.filter(q => pcat(q.p) === pcat(c.p)).length, meal = a >= 660 && a <= 840 || a >= 1050, pr = path.length && real.has(path[path.length - 1].p.name + '|' + c.p.name);
        go([...path, { p: c.p, a, dep, l, f }], c.p, dep, sc + (1 + (food ? (meal ? .1 : -.6) - same * 2 : (f ?? .4)) - (food ? 0 : same * .2)) * [1, .8, .45, .25][path.length] + (pr ? .3 : 0), km + l.k, drv + l.m); } };
    go([], o, T0, 0, 0, 0); out.sort((a, b) => b.sc - a.sc); const best = [], key = r => new Set(r.path.map(q => q.p.name)); for (const r of out) { const K = key(r); if (best.every(b => { const B = key(b), n = [...K].filter(v => B.has(v)).length; return n <= Math.max(K.size, B.size) / 2; })) best.push(r); if (best.length > 2) break; } return best; }
  const nowH = () => { const h = new Date().getHours() + 1; return h < 5 || h > 16 ? 8 : h; };
  const sgH = (n, l, L, cur) => `<div class="pn-f"><span class="lab" id="pl_${n}">${l}</span><div class="sg" role="group" aria-labelledby="pl_${n}">${L.map(([v, x]) => `<button type="button" data-pn="${n}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${x}</button>`).join('')}</div></div>`;
  const planH = () => { PN.s ||= nowH(); return `<div class="pn"><form class="pn-q"><div class="pn-f"><label class="lab" for="pnw">${t('pnW')}</label><select id="pnw">${TOWNS.map(([k, n]) => `<option value="${k}" ${PN.w === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}${navigator.geolocation ? `<option value="geo" ${PN.w === 'geo' ? 'selected' : ''}>${t('pnGeo')}</option>` : ''}</select></div>
      <div class="pn-f"><label class="lab" for="pns">${t('pnS')}</label><select id="pns">${Array.from({ length: 13 }, (_, i) => i + 5).map(h => `<option value="${h}" ${PN.s === h ? 'selected' : ''}>${hh(h)}</option>`).join('')}</select></div>${sgH('h', t('pnH'), [3, 5, 8, 12].map(h => [h, cnt(h, 'hr')]), PN.h)}${sgH('v', t('pnV'), [['motor', t('mt')], ['mobil', t('cr')]], PN.v)}<button class="btn" type="submit">${t('pnGo')} ${ic('right')}</button></form><div class="pn-r" id="pnr" aria-live="polite">${PN.R ? pnRes() : ''}</div></div>`; };
  function pnRes() { const L = PN.R; if (typeof L === 'string') return `<p class="pn-no">${t(L)}</p>`; const r = L[PN.i], o = PN.o, tix = r.path.reduce((s, q) => s + tixAmt(q.p, 1), 0), fuel = D.moda ? Math.round(r.km * (+D.moda[PN.v] || 0) / 1000) * 1000 : 0, names = r.path.map(q => q.p.name), tr = trips.find(x => names.length > 1 && kd(x) === 'done' && x.plan.some(d => d.stops.filter(s => !s.edge).map(s => s.name).join('|').includes(names.join('|'))));
    const gm = 'https://www.google.com/maps/dir/?api=1' + (PN.w === 'geo' ? '' : `&origin=${o.lat},${o.lon}&destination=${o.lat},${o.lon}`) + (PN.w === 'geo' ? `&destination=${r.path[r.path.length - 1].p.lat},${r.path[r.path.length - 1].p.lon}` : '') + ((w => w.length ? '&waypoints=' + encodeURIComponent(w.map(q => q.p.lat + ',' + q.p.lon).join('|')) : '')(PN.w === 'geo' ? r.path.slice(0, -1) : r.path));
    return `${L.length > 1 ? `<div class="sg pn-t" role="group" aria-label="${t('pnR')}">${L.map((x, i) => `<button type="button" data-pr="${i}" aria-pressed="${i === PN.i}">${t('pnR')} ${i + 1}</button>`).join('')}</div>` : ''}
      <h3>${esc(names.join(' → '))}</h3><ul class="facts"><li>${ic('route')} ± ${Math.round(r.km)} km</li>${tix ? `<li>${ic('tick')} ${rp(tix)} ${t('pnTx')}</li>` : ''}${fuel ? `<li>${ic('pin')} ± ${rp(fuel)} ${t('pnFu')}</li>` : ''}</ul>${tr ? `<p class="pn-re">${ic('ok')} <span>${t('pnRe')} <a href="${tHref(tr.slug)}">${esc(tx(tr.title).replace(/\*/g, ''))}</a></span></p>` : ''}
      <ol class="pn-l"><li class="e"><b>${m2t(PN.s * 60)}</b><span>${t('pnLv')} · ${esc(PN.w === 'geo' ? t('pnGeo') : o.name)}</span></li>${r.path.map(q => `<li><b>${m2t(q.a)}</b><a href="${pHref(q.p.slug)}">${pic(q.p.img, '120px', '')}<span><strong>${esc(q.p.name)}</strong><small>${[kmT(q.l.k), durT(q.dep - q.a) + ' ' + t('pnSt'), q.p.tix ? tixT(q.p.tix) : ''].filter(Boolean).map(esc).join(' · ')}</small>${q.f != null && q.f >= .6 ? `<em>${ic('sun')} ${t('pnL')}</em>` : ''}</span></a></li>`).join('')}<li class="e"><b>${m2t(r.back)}</b><span>${t('pnBk')} · ${esc(PN.w === 'geo' ? t('pnGeo') : o.name)}</span></li></ol>
      <a class="btn" href="${esc(gm)}" target="_blank" rel="noopener noreferrer">${t('pnGm')} ${ic('arr')}</a><p class="fine">${t('pnF')}</p>`; }
  const pnDraw = () => { const b = $('#pnr'); if (!b) return; b.innerHTML = PN.R ? pnRes() : ''; $$('[data-pr]', b).forEach(x => x.onclick = () => { PN.i = +x.dataset.pr; pnDraw(); $(`[data-pr="${PN.i}"]`, b).focus({ preventScroll: true }); }); };
  const pnGo = async () => { let o; PN.i = 0; if (PN.w === 'geo') { try { const g = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { timeout: 12000, maximumAge: 0 })); o = { lat: g.coords.latitude, lon: g.coords.longitude }; } catch { PN.R = 'pnGe'; return pnDraw(); } if (kmB(o, { lat: -8.6, lon: 116.32 }) > 85) { PN.R = 'pnFar'; return pnDraw(); } } else { const g = TOWNS.find(x => x[0] === PN.w); o = { name: g[1], lat: g[2], lon: g[3] }; }
    PN.o = o; const L = planR(o, PN.s * 60, PN.h, PN.v); PN.R = L.length ? L : 'pnNo'; pnDraw(); if (innerWidth <= 860) $('#pnr').scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'start' }); };
  const wirePn = () => { const f = $('.pn-q'); if (!f) return; $('#pnw').onchange = e => { PN.w = e.target.value; }; $('#pns').onchange = e => { PN.s = +e.target.value; }; $$('[data-pn]', f).forEach(b => b.onclick = () => { PN[b.dataset.pn] = b.dataset.pn === 'h' ? +b.dataset.v : b.dataset.v; $$(`[data-pn="${b.dataset.pn}"]`, f).forEach(x => x.setAttribute('aria-pressed', x === b)); }); f.onsubmit = e => { e.preventDefault(); pnGo(); }; pnDraw(); };
  /* this month in Lombok: the same month in the archive, changes by itself */
  const MO = arr(Object.keys(D.bulan || {}).map(Number)).filter(m => arr(D.bulan[m]).some(x => IMG[x.m])).sort((a, b) => a - b), moN = (m, s = 'long') => new Date(2026, m - 1, 1).toLocaleDateString(loc(), { month: s }), moOk = fx('bulan') && MO.length > 2; let moC = MO.includes(new Date().getMonth() + 1) ? new Date().getMonth() + 1 : 0;
  const moL = () => arr(D.bulan?.[moC]).filter(x => IMG[x.m]).slice(0, 4), moBody = () => `<p class="mo-s">${ic('sun')} ${t([12, 1, 2, 3].includes(moC) ? 'moWet' : [4, 11].includes(moC) ? 'moMid' : 'moDry')}</p><div class="mo-g n${moL().length}">${moL().map((x, i) => `<button type="button" data-mo="${i}"><span class="sr">${t('photo')}:</span>${pic(x.m, i ? 'card' : '(max-width:860px) 100vw, 50vw', '', true, 'pos')}<span class="cap"><b>${esc(x.name)}</b>${esc(moN(moC))} ${esc(x.y)}</span></button>`).join('')}</div>`;
  const moHead = () => rich(t('moT').replace('{m}', moN(moC)));
  const wireMo = () => { const s = $('#month'); if (!s) return; const ph = () => $$('[data-mo]', s).forEach(b => b.onclick = () => light(+b.dataset.mo, moL().map(x => ({ m: x.m, cap: `${x.name} · ${moN(moC)} ${x.y}`, pl: placeBy[x.name] })), b)); ph(); { const r = $('.mo-t', s), b = $('[data-mm][aria-pressed=true]', s); if (r && b) r.scrollLeft += b.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - b.offsetWidth) / 2; } $$('[data-mm]', s).forEach(b => b.onclick = () => { moC = +b.dataset.mm; $$('[data-mm]', s).forEach(x => x.setAttribute('aria-pressed', x === b)); $('h2', s).innerHTML = moHead(); $('#mob').innerHTML = moBody(); ph(); }); };
  /* one place, many hours */
  const jamL = p => fx('jam') ? arr(p.jam).filter(x => IMG[x.m]) : [], jamT = x => `${t('su_' + x.su)} · ${en() ? x.t : x.t.replace(':', '.')}`;
  const jamH = p => { const L = jamL(p); return L.length < 3 ? '' : `<div class="plt jm"><h2>${rich(t('jmT'))}</h2><p>${t('jmP')}</p><div class="jm-s">${L.map((x, i) => `<div class="jm-i${i ? '' : ' on'}"${i ? ' aria-hidden="true"' : ''}>${pic(x.m, '(max-width:1280px) 100vw, 1200px', `${p.name}, ${jamT(x)}`)}</div>`).join('')}<span class="jm-c" aria-hidden="true">${jamT(L[0])}</span></div><input type="range" id="jmr" min="0" max="${L.length - 1}" step="1" value="0" aria-label="${t('jmR')}" aria-valuetext="${esc(jamT(L[0]))}"><div class="jm-x" style="--n:${L.length}">${L.map((x, i) => `<button type="button" data-jm="${i}" aria-pressed="${!i}"><b>${en() ? x.t : x.t.replace(':', '.')}</b><span>${t('su_' + x.su)}</span></button>`).join('')}</div></div>`; };
  const wireJam = p => { const r = $('#jmr'); if (!r) return; const L = jamL(p), set = i => { r.value = i; r.setAttribute('aria-valuetext', jamT(L[i])); r.style.setProperty('--p', i / (L.length - 1)); $$('.jm-i').forEach((e, k) => { e.classList.toggle('on', k === i); k === i ? e.removeAttribute('aria-hidden') : e.setAttribute('aria-hidden', 'true'); }); $('.jm-c').textContent = jamT(L[i]); $$('[data-jm]').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }; r.oninput = () => set(+r.value); $$('[data-jm]').forEach(b => b.onclick = () => set(+b.dataset.jm)); set(0); };
  /* honest costs: my notes, worked out for your group. Tickets and food per person, fuel and parking per vehicle, rooms per two */
  const HT = { n: 0, v: '' }, htOn = c => fx('hitung') && c?.items?.length && D.moda, seats = v => v === 'mobil' ? 6 : 2, htReset = () => { HT.n = 0; HT.v = ''; };
  function htCost(c) { if (!htOn(c) || (!HT.n && !HT.v)) return c; const n = HT.n || c.people, v = HT.v || 'motor', nv = Math.ceil(n / seats(v)), nv0 = Math.ceil(c.people / 2), rate = (+D.moda[v] || 1) / (+D.moda.motor || 1);
    const items = c.items.map(i => { let a; if (isLbl(i, /^Bahan bakar/)) a = i.amount / nv0 * nv * rate; else if (isLbl(i, /^Parkir|^Transport/) || placeBy[i.loc]?.tix?.per === 'kendaraan' && isLbl(i, /^Tiket/)) a = i.amount / nv0 * nv; else if (isLbl(i, /^Penginapan/)) a = i.amount / Math.ceil(c.people / 2) * Math.ceil(n / 2); else a = i.amount / c.people * n; a = Math.round(a / 500) * 500; return { ...i, amount: a, pp: Math.round(a / n) }; }), total = items.reduce((s, i) => s + i.amount, 0);
    return { ...c, people: n, total, pp: Math.round(total / n), items, my: 1 }; }
  const htH = (c0, c) => !htOn(c0) ? '' : `<div class="ht" role="group" aria-label="${t('htT')}"><b>${t('htT')}</b><div class="ht-n"><button type="button" data-hn="-1" aria-label="${t('htK')}" ${c.people < 2 ? 'disabled' : ''}>−</button><output aria-live="polite" aria-label="${t('htN')}">${cnt(c.people, 'ppl')}</output><button type="button" data-hn="1" aria-label="${t('htA')}" ${c.people > 11 ? 'disabled' : ''}>+</button></div><div class="sg" role="group" aria-label="${t('pnV')}">${[['motor', 'mt'], ['mobil', 'cr']].map(([v, k]) => `<button type="button" data-hv="${v}" aria-pressed="${(HT.v || 'motor') === v}">${t(k)}</button>`).join('')}</div></div>`;
  const htF = (c0, c) => !c.my ? '' : `<p class="fine ht-f">${t('htF').replace('{v}', seats(HT.v || 'motor')).replace('{k}', t((HT.v || 'motor') === 'motor' ? 'mt' : 'cr').toLowerCase())}</p><p class="ht-o"><span>${t('htO')} ${cnt(c0.people, 'ppl')}, ${rp(c0.total)}</span> <button type="button" class="tlink" data-hb>${t('htB')}</button></p>`;
  const wireHt = c0 => { const re = sel => { drawBudget(); wire(); refocus(...sel); }; $$('[data-hn]').forEach(b => b.onclick = () => { HT.n = Math.max(1, Math.min(12, (HT.n || c0.people) + +b.dataset.hn)); re([`[data-hn="${b.dataset.hn}"]:not([disabled])`, '[data-hn]:not([disabled])']); }); $$('[data-hv]').forEach(b => b.onclick = () => { HT.v = b.dataset.hv; HT.n ||= c0.people; re([`[data-hv="${HT.v}"]`]); }); const k = $('[data-hb]'); if (k) k.onclick = () => { htReset(); re(['[data-hn="1"]']); }; };
  /* the map of everywhere I have been: a third way to look at Places */
  const pmL = () => pList().filter(p => p.lat != null), pmX = () => fx('peta') ? arr(D.jejak).filter(p => p.lat != null && (!st.pcat || catK(p) === st.pcat)) : [], pmOk = () => fx('peta') && arr(D.places).filter(p => p.lat != null).length > 4;
  const pmH = () => { const A = [...pmL(), ...pmX()], K = new Set(A.map(p => p.area).filter(Boolean)).size; return `<div class="wrap pm"><p class="pm-p">${t(K > 1 ? 'pmP' : 'pmP1').replace('{n}', A.length).replace('{k}', K)}${pmX().length ? ` ${t('pmD')}` : ''}</p><div class="map" id="pmap"></div></div>`; };
  let pm = null, pmRO = null;
  async function pmDraw() { pm?.remove(); pm = null; const el = $('#pmap'); if (!el) return; try { await lib(); } catch { el.textContent = t('mapOff'); return; } if (el !== $('#pmap') || pm) return; const A = pmL(), X = pmX(); if (!A.length && !X.length) return;
    pm = L.map(el, { scrollWheelZoom: false, fadeAnimation: false }); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: '&copy; OpenStreetMap' }).addTo(pm); pm.fitBounds(L.latLngBounds([...A, ...X].map(p => [p.lat, p.lon])), { padding: [34, 34], maxZoom: 13 }); pmRO?.disconnect(); pmRO = new ResizeObserver(() => pm?.invalidateSize()); pmRO.observe(el);
    const put = (p, c, s, z) => L.marker([p.lat, p.lon], { icon: L.divIcon({ className: '', html: `<div class="${c}"></div>`, iconSize: [s, s], iconAnchor: [s / 2, s / 2] }), title: p.name, alt: p.name, zIndexOffset: z }).addTo(pm);
    X.forEach(p => put(p, 'pmd', 24, 0).bindPopup(`<b>${esc(p.name)}</b><br>${esc(tx(p.cat))}${p.area ? ' · ' + esc(p.area) : ''}`)); A.forEach(p => put(p, 'pmk', 30, 500).bindPopup(`<div class="pmc">${pic(p.img, 'thumb', '')}<div><b>${esc(p.name)}</b><small>${esc(tx(p.cat))}${p.tix ? ' · ' + tixT(p.tix) : ''}</small>${p.slug ? `<a href="${pHref(p.slug)}">${t('plOpen')}</a>` : ''}</div></div>`, { minWidth: 220 })); }
  /* two places side by side */
  const hSpan = p => { const H = arr(p.hrs?.h).map(Number), R = []; if (H.length !== 16) return ''; for (let i = 0; i < 16; i++) if (H[i] >= 60) { let j = i; while (j < 15 && H[j + 1] >= 60) j++; R.push({ i, j, s: H.slice(i, j + 1).reduce((x, y) => x + y, 0) }); i = j; } return R.sort((x, y) => y.s - x.s).slice(0, 2).sort((x, y) => x.i - y.i).map(r => `${hh(r.i + 5)}–${hh(r.j + 6)}`).join(', '); };
  const cmOk = () => fx('banding') && arr(D.places).filter(p => p.slug).length > 1;
  function compare(p0) { const L = arr(D.places).filter(p => p.slug), near = a => { const S_ = L.filter(q => q !== a && pcat(q) === pcat(a)), R_ = S_.length ? S_ : L.filter(q => q !== a); return a.lat == null ? R_[0] : R_.slice().sort((x, y) => (x.lat == null ? 1e9 : kmB(a, x)) - (y.lat == null ? 1e9 : kmB(a, y)))[0]; }; let a = p0 || L.find(p => /^Mawun$/i.test(p.name)) || L[0], b = !p0 && L.find(p => /^Selong Belanak$/i.test(p.name) && p !== a) || near(a);
    const opt = (cur, no) => pGroups().map(g => `<optgroup label="${esc(g.name)}">${g.L.filter(p => p.slug).map(p => `<option value="${esc(p.slug)}" ${p === cur ? 'selected' : ''} ${p === no ? 'disabled' : ''}>${esc(p.name)}</option>`).join('')}</optgroup>`).join('');
    const d = dlg(box(t('cmB'), `<h2>${rich(t('cmT'))}</h2><div id="cmx"></div>`), 'cmd'), X = $('#cmx', d), no = `<span class="cm-n">${t('cmX')}</span>`;
    const draw = foc => { const two = f => `<td>${f(a) || no}</td><td>${f(b) || no}</td>`, row = (l, f) => f(a) || f(b) ? `<tr class="cm-l"><th scope="row" colspan="2">${l}</th></tr><tr>${two(f)}</tr>` : '';
      X.innerHTML = `<table class="cm"><caption class="sr">${esc(a.name)} · ${esc(b.name)}</caption><thead><tr>${[[a, b, 'cmA'], [b, a, 'cmZ']].map(([p, o, l], i) => `<th scope="col"><div class="cm-p">${pic(p.img, '(max-width:860px) 50vw, 420px', p.name)}</div><label class="sr" for="cm${i}">${t(l)}</label><select id="cm${i}">${opt(p, o)}</select></th>`).join('')}</tr></thead><tbody>
        ${row(t('cmC'), p => `${esc(tx(p.cat))}${p.area ? `<small>${esc(p.area)}</small>` : ''}`)}${row(t('cmTx'), p => p.tix ? tixT(p.tix) : '')}${row(t('cmH'), p => { const s = hSpan(p); return s && `${s}<span class="cm-h" aria-hidden="true">${arr(p.hrs.h).map(v => `<i style="--v:${Math.max(+v, 4)}%"></i>`).join('')}</span>`; })}${row(t('cmS'), p => +p.st ? '± ' + durT(+p.st) : '')}${row(t('cmV'), p => +p.prf?.d ? (+p.prf.d >= 10 ? cnt(10, 'prD').replace('10', '10+') : cnt(+p.prf.d, 'prD')) : p.prf ? prfT(p).replace(/<[^>]+>/g, '').replace(t('prf'), '').trim() : '')}${row(t('cmM'), p => arr(p.jam).map(x => t('su_' + x.su)).join(', '))}${row(t('cmR'), p => tripsAt(p).slice(0, 3).map(x => `<a href="${tHref(x.slug)}">${esc(tx(x.title).replace(/\*/g, ''))}</a>`).join('<br>'))}
        <tr class="cm-e">${[a, b].map(p => `<td><a class="tlink" href="${pHref(p.slug)}" aria-label="${esc(`${t('plOpen')}: ${p.name}`)}">${t('plOpen')} ${ic('right')}</a></td>`).join('')}</tr></tbody></table>${a.lat != null && b.lat != null ? `<p class="fine">${t('cmK').replace('{k}', kmT(kmB(a, b) * ROADF))}</p>` : ''}`;
      $('#cm0', d).onchange = e => { a = findP(e.target.value); draw(0); }; $('#cm1', d).onchange = e => { b = findP(e.target.value); draw(1); }; $$('a', X).forEach(l => l.addEventListener('click', e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; d.dataset.keep = 1; d.close(); })); if (foc != null) $('#cm' + foc, d).focus(); }; draw(); }
  const nfH = () => `<section class="s tpage nf"><div class="wrap"><div class="kick">${t(PAGE === 'place' ? 'sPlaces' : 'sNotes')}</div><h1 id="trip-h" tabindex="-1">${rich(t(NF ? 'pnfT' : PAGE === 'place' ? 'nfPl' : 'nfT'))}</h1><p>${t(NF ? 'pnfP' : PAGE === 'place' ? 'nfPlP' : 'nfP')}</p><div class="hero-b"><a class="btn" href="trips">${t('seeAll')} ${ic('right')}</a><a class="tlink" href="./">${t('home')}</a></div></div></section>`;
  // the places: six in a calm grid of three; "Show all" brings in the rest (staggered, focus on the first new one)
  const pvMap = () => pmOk() && st.pv === 'map', pvOn = () => arr(D.places).length >= 3 && st.pv !== 'grid' && !pvMap(), pvNow = () => pvMap() ? 'map' : pvOn() ? 'flow' : 'grid';
  const placeH = (p, i) => `<article class="cd"><div class="cd-p">${pic(p.img, 'card', '')}</div><div class="cd-b"><div class="kick">${esc(tx(p.cat))}${p.area ? ' · ' + esc(p.area) : ''}</div><h3>${p.slug ? `<a class="cd-o" href="${pHref(p.slug)}">${esc(p.name)}</a>` : `<button class="cd-o" data-pd="${i}">${esc(p.name)}</button>`}</h3>${tx(p.note) ? `<p>${esc(tx(p.note))}</p>` : ''}${prfT(p)}<div class="meta">${p.tix ? `<span>${ic('tick')} ${t('tix')} ${tixT(p.tix)}</span>` : ''}${tipT(p.tips)}</div></div></article>`;
  const pBar = () => { const K = pCats(), N = arr(D.places).length; if (K.length < 2 && N < 3) return '';
    return `<div class="pbar">${K.length > 1 ? `<div class="flt" role="group" aria-label="${t('pCat')}">${[['', t('all')], ...K].map(([v, l]) => `<button data-pc="${esc(v)}" aria-pressed="${(st.pcat || '') === v}">${esc(l)}</button>`).join('')}</div>` : '<span></span>'}
      <div class="pbar-r">${cmOk() ? `<button type="button" class="pill" data-cm>${t('cmB')}</button>` : ''}${N >= 3 ? `<div class="sg" role="group" aria-label="${t('pView')}"><button data-pv="flow" aria-pressed="${pvOn()}">${t('pvFlow')}</button><button data-pv="grid" aria-pressed="${pvNow() === 'grid'}">${t('pvGrid')} · ${N}</button>${pmOk() ? `<button data-pv="map" aria-pressed="${pvMap()}">${t('pvMap')}</button>` : ''}</div>` : ''}</div></div>`; };
  const pBody = () => pvMap() ? pmH() : pvOn() ? (pfGrouped() ? `<div class="pf-gs">${pGroups().map((g, i) => pfH(g.L, g, i)).join('')}</div>` : pfH(pList())) : `<div class="wrap"><div class="cards" id="plc">${pList().map(placeH).join('')}</div></div>`;
  const wirePlaces = () => { const sec = $('#places'); if (!sec) return; const L = pList();
    $$('[data-pd]', sec).forEach(b => b.onclick = () => placeDlg(L[+b.dataset.pd], b.closest('.cd')));
    $$('[data-pc]', sec).forEach(b => b.onclick = () => { if ((st.pcat || '') === b.dataset.pc) return; st.pcat = b.dataset.pc; st.pkx = {}; redrawP(); });
    $$('[data-pv]', sec).forEach(b => b.onclick = () => { if (b.dataset.pv === pvNow()) return; st.pv = b.dataset.pv; redrawP(); }); if ($('[data-cm]', sec)) $('[data-cm]', sec).onclick = () => compare(); if (pvMap()) { pmDraw(); return; }
    if (pfGrouped()) { const G = pGroups(); $$('.pf', sec).forEach(el => { const g = G.find(x => x.id === el.dataset.g); if (g) pfInit(el, g.L, g.id, 'h4'); }); } else pfInit($('#pf'), L); };
  const redrawP = () => { const sec = $('#places'); $$('[data-pc]', sec).forEach(x => x.setAttribute('aria-pressed', x.dataset.pc === (st.pcat || ''))); $$('[data-pv]', sec).forEach(x => x.setAttribute('aria-pressed', x.dataset.pv === pvNow()));
    $('#pbox').innerHTML = pBody(); wirePlaces(); stag($$('#plc > .cd')); if (!still()) $$('#pbox .pf').forEach(f => { f.classList.add('pf-new'); f.addEventListener('animationend', () => f.classList.remove('pf-new'), { once: true }); }); };
  // phone menu: Escape or a click outside closes it (Escape puts focus back on the menu button)
  const closeMenu = back => { const nv = $('#nav'), mb = $('#mnu'); if (!nv?.classList.contains('open')) return; nv.classList.remove('open'); mb?.setAttribute('aria-expanded', 'false'); solid(); if (back) mb?.focus(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#nav')?.classList.contains('open')) { e.preventDefault(); closeMenu(true); } });
  document.addEventListener('click', e => { if ($('#nav')?.classList.contains('open') && !e.target.closest?.('#nav, #mnu')) closeMenu(false); });
  function drawPage() {
    no = 0; document.documentElement.lang = lang; setTitle(); const sk = document.querySelector('.skip'); if (sk) { sk.textContent = t('skip'); sk.onclick = e => { const m = $('#main'); if (!m) return; e.preventDefault(); m.focus({ preventScroll: true }); m.scrollIntoView(); }; }
    const H = D.hero || {}, A = D.about && typeof D.about === 'object' ? D.about : null, aName = String(A?.name || ''), places = arr(D.places), ideas = arr(D.ideas), faq = arr(D.faq), links = arr(D.links), strip = arr(D.strip), EX = D.explore || {};
    const anyCost = trips.some(x => x.cost), home = PAGE === 'home', BR = D.brand || 'EXPLORE-IN';
    const k1 = kick(t('sTrips')); const FOOT = reel.length && !D.noFoot; st.kF = FOOT ? kick(t('sFoot')) : ''; // the band can be hidden in the CMS (its photos still serve the fan and the places)
    if (PAGE === 'trip' && trips.length) { st.k2 = kick(t('sNotes')); st.k3 = anyCost ? kick(t('sBudget')) : ''; }
    // place in the fan: --k = offset from the middle card (signed), --a = distance (the middle card is on top; phones hide the outer ones)
    const fanPos = (i, n) => { const k = i - (n - 1) / 2, a = Math.round(Math.abs(k)); return `style="--k:${k.toFixed(1)};--a:${a}" data-a="${a}"`; };
    const fan = reel.length ? reel.slice(0, 7) : trips.map(x => ({ m: x.cover, name: tx(x.title), slug: x.slug })).filter(r => IMG[r.m]).slice(0, 7);
    const bl = (f, c, w, h) => `<img class="${c}" src="brand/${f}.png" width="${w}" height="${h}" alt="">`; // white over the photo, full colour once the header is solid
    // the logo goes home from the inner pages (to the top on the home page)
    const logo = `<a class="logo" href="${home ? '#main' : './'}" aria-label="${esc(home ? BR : `${BR}: ${t('home')}`)}">${bl('c2-logo-white', 'w', 960, 160)}${DK('c2-logo-dark', bl('c2-logo-color', 'c', 960, 160))}</a>`;
    const flogo = `<a class="logo" href="${home ? '#main' : './'}" aria-label="${esc(home ? BR : `${BR}: ${t('home')}`)}">${DK('c2-symbol-dark', bl('c2-symbol', '', 480, 504))}</a>`;
    const head = (k, h, p) => `<div class="sh"><div>${k}<h2>${rich(h)}</h2></div><p>${esc(p)}</p></div>`;
    const made = String(C.made || ''), mD = new Date(made), mOk = made && !isNaN(mD);
    root.innerHTML = `${C.preview ? `<div class="prev">${t('prev')}</div>` : ''}
    <header><div class="wrap hd">${logo}
      <nav id="nav" aria-label="Menu"><a href="${home ? '#explore' : 'trips'}" ${PAGE === 'trips' ? 'aria-current="page"' : ''}>${t('nTrips')}</a>${FOOT ? `<a href="${H0}#footage">${t('nFoot')}</a>` : ''}${places.length ? `<a href="${H0}#places">${t('nPlaces')}</a>` : ''}${ideas.length ? `<a href="${H0}#ideas">${t('sIdeas')}</a>` : ''}${A ? `<a href="${H0}#story">${t('nAbout')}</a>` : ''}${faq.length ? `<a href="${H0}#faq">${t('nFaq')}</a>` : ''}</nav>
      ${langSw()}<a class="btn go" href="${H0}#explore">${t('find')}</a><button class="sv" id="sv" aria-label="${t('saved')}">${ic('mark')}<span>${t('saved')}</span><i id="svn" ${saved().length ? '' : 'hidden'}>${saved().length}</i></button><button class="mnu" id="mnu" aria-label="${t('menu')}" aria-expanded="false" aria-controls="nav">${ic('menu')}</button></div></header>
    ${PAGE === 'trips' ? `<main id="main" tabindex="-1" style="outline:none">${allH()}</main>` : PAGE === 'place' ? `<main id="main" tabindex="-1" style="outline:none">${st.miss ? nfH() : plPageH()}</main>` : PAGE === 'trip' ? `<main id="main" tabindex="-1" style="outline:none">${st.miss ? nfH() : trips.length ? `<section class="s route tpage" id="trip"></section>${anyCost ? '<section class="s" id="budget"></section>' : ''}<nav class="tend" id="tend" aria-label="${t('moreT')}"></nav>` : `<section class="s tpage"><div class="wrap"><div class="none">${t('noT')}</div></div></section>`}</main>` : `<main id="main" tabindex="-1" style="outline:none"><div class="hero ${fan.length > 2 ? '' : 'nofan'}"${heroSky(H.img || reel[0]?.m) && heroWord(H) ? ` data-m="${esc(H.img || reel[0]?.m)}"` : ''}><div class="hero-bg">${pic(H.img || reel[0]?.m, '100vw', '', 'hi')}${heroSky(H.img || reel[0]?.m) && heroWord(H) ? `<span class="hero-wl" aria-hidden="true"><span class="hero-wd">${esc(heroWord(H))}</span></span>${pic(H.img || reel[0]?.m, '100vw', '', false).replace('<img', '<img class="hfg" aria-hidden="true"')}` : ''}</div><div class="hero-in wrap"><div class="kick">${esc(tx(H.kick))}</div><h1>${words(tx(H.title))}</h1><p class="lead">${esc(tx(H.lead))}</p>${tx(H.sub) ? `<p class="sub">${esc(tx(H.sub))}</p>` : ''}
        <div class="hero-b"><a class="btn" href="#explore">${t('find')} ${ic('arr')}</a>${trips.length > 2 ? `<button class="tlink" id="qz">${t('help')} ${ic('right')}</button>` : FOOT ? `<a class="tlink" href="#footage">${t('sFoot')} ${ic('right')}</a>` : ''}</div></div>
        ${fan.length > 2 ? `<div class="fan">${fan.map((r, i) => reel.length ? `<button class="fc" ${fanPos(i, fan.length)} data-reel="${i}"><span class="sr">${t('photo')}: ${esc(r.name)}</span>${pic(r.m, fanSz(r.m), '', i > 2)}${badge(r)}</button>` : `<a class="fc" ${fanPos(i, fan.length)} href="${tHref(r.slug)}" aria-label="${esc(`${t('read')}: ${r.name}`)}">${pic(r.m, fanSz(r.m), r.name, i > 2)}</a>`).join('')}</div>` : ''}</div>
      ${tx(H.cap) ? `<p class="hero-cap"><b>${esc(tx(H.cap))}</b>${tx(H.capt) ? ` <span>${esc(tx(H.capt))}</span>` : ''}</p>` : ''}
      ${strip.length ? `<div class="strip"><div class="wrap">${strip.map(x => `<span>${esc(tx(x))}</span>`).join('')}</div></div>` : ''}
      <section class="s" id="explore"><div class="wrap">${head(k1, tx(EX.title), tx(EX.text))}
        <div id="tlist" class="tgrid ${hlT.length === 1 ? 'one' : ''}">${listT()}</div>${trips.length > hlT.length ? `<div class="more allm"><a class="btn light" href="trips">${t('seeAll')} · ${trips.length} ${ic('right')}</a></div>` : ''}</div></section>
      ${FOOT ? `<section class="s foot" id="footage"></section>` : ''}
      ${fx('plan') && PL_().length > 5 ? `<section class="s" id="plan"><div class="wrap">${head(kick(t('pnK')), t('pnT'), t('pnP'))}${planH()}</div></section>` : ''}
      ${moOk ? `<section class="s" id="month"><div class="wrap">${moC ||= MO[0], `<div class="sh"><div>${kick(t('moK'))}<h2>${moHead()}</h2></div><p>${t('moP')}</p></div>`}<div class="flt mo-t" role="group" aria-label="${t('moN')}">${MO.map(m => `<button type="button" data-mm="${m}" aria-pressed="${m === moC}">${esc(moN(m))}</button>`).join('')}</div><div id="mob">${moBody()}</div></div></section>` : ''}

      ${places.length ? `<section class="s" id="places"><div class="wrap">${head(kick(t('sPlaces')), t('pT'), t('pP'))}${pBar()}</div><div id="pbox">${pBody()}</div></section>` : ''}
      ${ideas.length ? `<section class="s" id="ideas" ${places.length ? 'style="padding-top:0"' : ''}><div class="wrap">${head(kick(t('sIdeas')), t('iT'), t('iP'))}<div class="cards">${ideas.map(p => `<article class="cd"><div class="cd-p">${pic(p.img, 'card')}<span class="tag idea">${t('idea')}</span></div><div class="cd-b"><div class="kick">${cnt(+p.days || 1, 'day')}${p.km ? ` · ± ${Math.round(p.km)} km` : ''}</div><h3>${esc(tx(p.title))}</h3><p>${esc(arr(p.places).join(' → '))}</p>${p.pp ? `<div class="chips"><span>± ${rp(p.pp)} ${t('perO')}</span></div>` : ''}</div></article>`).join('')}</div></div></section>` : ''}
      ${A ? `<section class="s" id="story" style="padding-top:${anyCost || places.length || ideas.length ? 0 : ''}"><div class="wrap"><div class="story"><div class="story-p">${pic(A.img, '50vw', aName)}<p>${esc(tx(A.quote))}</p></div><div class="story-t">${kick(`${t('sAbout')} ${aName.split(' ')[0]}`)}<h2>${rich(tx(A.title))}</h2><p>${esc(tx(A.text))}</p><div class="sig">${esc(aName)}</div><div class="kick r">${esc(tx(A.role))}</div>${links.length ? `<div class="soc">${links.map(u => `<a class="tlink" href="${esc(u.url)}" target="_blank" rel="noopener noreferrer">${esc(u.name)} ${ic('arr')}</a>`).join('')}</div>` : ''}</div></div></div></section>` : ''}
      ${faq.length ? `<section class="s" id="faq" style="padding-top:0"><div class="wrap fq"><div>${kick(t('sFaq'))}<h2>${rich(t('faqT'))}</h2></div><div>${faq.map(f => `<details><summary>${esc(tx(f.q))}</summary><p>${esc(tx(f.a))}</p></details>`).join('')}</div></div></section>` : ''}
      <div class="end">${(() => { const E = D.end || {}, m = E.img || reel[Math.min(reel.length - 1, 2)]?.m; return (m ? pic(m, '100vw') : '') + `<div class="kick">${tx(E.kick) ? esc(tx(E.kick)) : t('endK')}</div><h2>${tx(E.title) ? rich(tx(E.title)) : rich(t('endT'))}</h2>`; })()}<a class="btn light" href="#explore">${t('find')} ${ic('arr')}</a></div></main>`}
    <footer><div class="wrap ft">${flogo}<span>© ${mOk ? made.slice(0, 4) + ' ' : ''}${esc(aName || BR)}</span>${mOk ? `<span>${t('upd')} ${mD.toLocaleDateString(loc(), dF)}</span>` : ''}</div></footer>`;
    // language switch: a quiet redraw (no reveal, no intro, no timeline drawing), same scroll position, focus back on the switch
    onLang(() => { const y = scrollY; quiet = true; try { drawPage(); } catch (e) { fail(e); } finally { quiet = false; } scrollTo({ top: y, behavior: 'instant' }); $$('[data-l]').find(b => b.offsetParent && (b.dataset.l === lang || innerWidth <= 520))?.focus({ preventScroll: true }); });
    $('#sv').onclick = savedBox; if ($('#qz')) $('#qz').onclick = quiz;
    const nv = $('#nav'), mb = $('#mnu'); mb.onclick = () => { const o = !nv.classList.contains('open'); nv.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); solid(); if (o) $('a', nv)?.focus(); };
    $$('a', nv).forEach(a => a.addEventListener('click', () => closeMenu(false)));
    if (PAGE === 'place' && !st.miss) { wire(); wirePl(); } else if (PAGE === 'trips') { drawAll(); wireAll(); } else if (PAGE === 'trip' && trips.length && !st.miss) drawTrip(!quiet); else wire();
    drawReel(); wirePlaces(); wirePn(); wireMo(); solid();
    // first visit only: per-element reveal and the hero intro (from dark, title lines, lead, buttons, the fan dealt out; done by about 2.2s)
    if (!drawn && !quiet) { reveal(root); const h = $('.hero'); if (h && !still()) { h.classList.add('intro'); setTimeout(() => h.classList.remove('intro'), 2400); } }
    heroLayer(); requestAnimationFrame(() => requestAnimationFrame(heroLayer));   // again once the crop of this shape is on (data-crs)
    drawn = true;
  }
  const draw = () => { try { drawPage(); } catch (e) { fail(e); } };
  draw();
  if (/^#\w+$/.test(location.hash)) setTimeout(() => go(location.hash.slice(1)), 60);
  addEventListener('hashchange', () => { const s = (/^#trip\/([\w-]+)/.exec(location.hash) || [])[1]; if (s) openTrip(s); });
})().catch(e => { console.error(e); const r = document.getElementById('root'); if (r && !r.querySelector('main')) r.innerHTML = '<main class="soon" id="main"><p role="alert">The page couldn\'t load. Try again in a moment.</p></main>'; });
// photos with an own area per shape: each frame takes the area of the shape closest to it (banner, wide, PDF, card, phone)
(() => { const AS = [['ban', 3.5], ['pdf', 186 / 88], ['wide', 16 / 9], ['card', 4 / 3], ['sq', 1], ['por', 3 / 4], ['phone', 9 / 16]]; // same list as CROP_AS in the dashboard
  const pick = r => AS.reduce((b, s) => Math.abs(Math.log(r / s[1])) < Math.abs(Math.log(r / b[1])) ? s : b)[0];
  // the photo's own frame (layout size: no turn, zoom or 3D bend in it). The box around it can be a whole card, like "trip berikutnya"
  const run = () => document.querySelectorAll('img[data-crs]').forEach(im => { const b = { width: im.offsetWidth, height: im.offsetHeight }; if (!b.height) return; let s; try { s = JSON.parse(im.dataset.crs); } catch { return; }
    const c = s[pick(b.width / b.height)]; if (!c || im.dataset.crk === pick(b.width / b.height)) return; im.dataset.crk = pick(b.width / b.height);
    im.style.objectPosition = c.x + '% ' + c.y + '%'; const z = +c.z || 1; im.style.scale = im.dataset.crh !== 'pos' && z > 1 ? z : ''; im.style.transformOrigin = c.x + '% ' + c.y + '%'; });
  let q = 0; const later = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; run(); }); };
  addEventListener('ei-crop', run); new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', () => { document.querySelectorAll('img[data-crk]').forEach(i => delete i.dataset.crk); later(); }); })();
// straightened photos: turn by a degrees and zoom just enough that no empty corner shows in this frame
(() => { const k = (a, r) => { const t = Math.abs(a) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return Math.max(c + s / r, c + s * r); };
  const run = () => document.querySelectorAll('img[data-cra]').forEach(im => { if (im.dataset.crh === 'pos') return; const b = { width: im.offsetWidth, height: im.offsetHeight }; if (!b.height) return; const a = +im.dataset.cra, r = b.width / b.height;
    const z = +im.dataset.crz || 1; im.style.rotate = a + 'deg'; im.style.scale = (z * k(a, r)).toFixed(3); });
  let q = 0; const later = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; run(); }); };
  addEventListener('ei-crop', run); new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('resize', later); })();
// magnetic buttons: with a mouse, a button leans toward the pointer from a little outside its edge and glides back when you leave. Not on touch, not with reduced motion
(() => { const OK = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)'), SEL = '.btn,.cf-a,.tnb,.adbtn,.sv,.mnu,.dh button,.lb>button', NEAR = 20, on = new Map(); let px = -1e4, py = -1e4, q = 0;
  const lim = (v, m) => Math.max(-m, Math.min(m, v));
  const step = () => { q = 0; const D = [...document.querySelectorAll('dialog[open]')].pop(); let best = null, bd = 1e9;
    if (OK.matches) (D || document).querySelectorAll(SEL).forEach(el => { if (el.disabled) return; const r = el.getBoundingClientRect(), o = on.get(el); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      const cx = r.left + r.width / 2 - (o ? o.x : 0), cy = r.top + r.height / 2 - (o ? o.y : 0), dx = px - cx, dy = py - cy; if (Math.abs(dx) > r.width / 2 + NEAR || Math.abs(dy) > r.height / 2 + NEAR) return;
      const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = { el, x: lim(dx * .28, 12), y: lim(dy * .4, 10) }; } });
    if (best && !on.has(best.el)) { const b = getComputedStyle(best.el).translate.split(' '); on.set(best.el, { x: 0, y: 0, bx: b[0] === 'none' ? '0px' : b[0], by: b[1] || '0px' }); }
    on.forEach((o, el) => { const t = best && best.el === el ? best : { x: 0, y: 0 }; o.x += (t.x - o.x) * .18; o.y += (t.y - o.y) * .18;
      if (!el.isConnected || t !== best && Math.hypot(o.x, o.y) < .15) { el.style.translate = ''; el.style.removeProperty('--mx'); el.style.removeProperty('--my'); on.delete(el); return; }
      el.style.translate = `calc(${o.bx} + ${o.x.toFixed(2)}px) calc(${o.by} + ${o.y.toFixed(2)}px)`; el.style.setProperty('--mx', o.x.toFixed(2) + 'px'); el.style.setProperty('--my', o.y.toFixed(2) + 'px');
      if (t !== best || Math.hypot(t.x - o.x, t.y - o.y) > .1) go(); }); };
  const go = () => { if (!q) q = requestAnimationFrame(step); };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px = e.clientX; py = e.clientY; go(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { px = py = -1e4; go(); }); })();
