// Cover images. COVERS holds addresses only: the pictures load from TVmaze and Wikipedia when a card is shown.
// Titles added later are looked up the same way by findCover().
(function (root) {
  const COVERS = {
    'arcane-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/536/1340287.jpg',
    'glass-onion-2022': 'https://upload.wikimedia.org/wikipedia/en/6/62/Glass_Onion_poster.jpg',
    'dark-2017': 'https://static.tvmaze.com/uploads/images/medium_portrait/504/1262352.jpg',
    'breaking-bad-2008': 'https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg',
    'better-call-saul-2015': 'https://static.tvmaze.com/uploads/images/medium_portrait/501/1253515.jpg',
    'mindhunter-2017': 'https://static.tvmaze.com/uploads/images/medium_portrait/501/1253490.jpg',
    'when-life-gives-you-tangerines-2025': 'https://static.tvmaze.com/uploads/images/medium_portrait/553/1383936.jpg',
    'crash-landing-on-you-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/235/588087.jpg',
    'extraordinary-attorney-woo-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/414/1035908.jpg',
    'my-mister-2018': 'https://static.tvmaze.com/uploads/images/medium_portrait/150/375701.jpg',
    'derry-girls-2018': 'https://static.tvmaze.com/uploads/images/medium_portrait/402/1007479.jpg',
    'heartstopper-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/632/1580747.jpg',
    'call-my-agent-2015': 'https://upload.wikimedia.org/wikipedia/en/b/bc/Call_My_Agent%21.png',
    'borgen-2010': 'https://static.tvmaze.com/uploads/images/medium_portrait/461/1154695.jpg',
    'the-law-according-to-lidia-poet-2023': 'https://upload.wikimedia.org/wikipedia/en/f/f4/La_Legge_di_Lidia_Poet.jpg',
    'trial-by-fire-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/441/1103289.jpg',
    'kingdom-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/498/1245252.jpg',
    'the-queen-s-gambit-2020': 'https://static.tvmaze.com/uploads/images/medium_portrait/510/1275203.jpg',
    'baby-reindeer-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/578/1447075.jpg',
    'lupin-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/646/1617244.jpg',
    'blue-eye-samurai-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/488/1220768.jpg',
    'beef-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/621/1554643.jpg',
    'stranger-things-2016': 'https://static.tvmaze.com/uploads/images/medium_portrait/595/1489169.jpg',
    'squid-game-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/576/1440521.jpg',
    'peaky-blinders-2013': 'https://static.tvmaze.com/uploads/images/medium_portrait/48/122213.jpg',
    'black-mirror-2011': 'https://static.tvmaze.com/uploads/images/medium_portrait/564/1411764.jpg',
    'the-diplomat-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/646/1615567.jpg',
    'ripley-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/500/1252264.jpg',
    'dept-q-2025': 'https://static.tvmaze.com/uploads/images/medium_portrait/571/1427771.jpg',
    'nobody-wants-this-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/646/1615448.jpg',
    'one-day-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/499/1247735.jpg',
    'maid-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/498/1246071.jpg',
    'bojack-horseman-2014': 'https://static.tvmaze.com/uploads/images/medium_portrait/405/1012627.jpg',
    'sex-education-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/483/1209495.jpg',
    'the-gentlemen-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/641/1603070.jpg',
    'the-fall-of-the-house-of-usher-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/476/1191759.jpg',
    'never-have-i-ever-2020': 'https://static.tvmaze.com/uploads/images/medium_portrait/461/1152604.jpg',
    'frieren-beyond-journey-s-end-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/479/1198409.jpg',
    'bridgerton-2020': 'https://static.tvmaze.com/uploads/images/medium_portrait/614/1535959.jpg',
    'adolescence-2025': 'https://static.tvmaze.com/uploads/images/medium_portrait/558/1395109.jpg',
    'delhi-crime-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/188/470620.jpg',
    'sacred-games-2018': 'https://static.tvmaze.com/uploads/images/medium_portrait/204/511629.jpg',
    'kota-factory-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/521/1304802.jpg',
    'the-railway-men-2023': 'https://thumb.wikimedia.org/wikipedia/en/thumb/a/a8/The_Railway_Men_Poster.jpg/330px-The_Railway_Men_Poster.jpg',
    'black-warrant-2025': 'https://static.tvmaze.com/uploads/images/medium_portrait/551/1378254.jpg',
    'kohrra-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/468/1170715.jpg',
    'panchayat-2020': 'https://static.tvmaze.com/uploads/images/medium_portrait/517/1293627.jpg',
    'mirzapur-2018': 'https://static.tvmaze.com/uploads/images/medium_portrait/619/1549499.jpg',
    'the-family-man-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/599/1498893.jpg',
    'paatal-lok-2020': 'https://static.tvmaze.com/uploads/images/medium_portrait/254/635178.jpg',
    'farzi-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/446/1115765.jpg',
    'made-in-heaven-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/472/1180990.jpg',
    'aspirants-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/632/1582225.jpg',
    'scam-1992-2020': 'https://upload.wikimedia.org/wikipedia/en/c/c8/Scam_1992_poster.png',
    'rocket-boys-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/521/1304759.jpg',
    'gullak-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/522/1306547.jpg',
    'pluribus-2025': 'https://static.tvmaze.com/uploads/images/medium_portrait/592/1481086.jpg',
    'drops-of-god-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/458/1145384.jpg',
    'black-bird-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/501/1254750.jpg',
    'slow-horses-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/641/1604425.jpg',
    'severance-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/548/1371406.jpg',
    'the-studio-2025': 'https://static.tvmaze.com/uploads/images/medium_portrait/569/1424520.jpg',
    'pachinko-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/532/1330795.jpg',
    'your-friends-neighbors-2025': 'https://static.tvmaze.com/uploads/images/medium_portrait/620/1550778.jpg',
    'bad-sisters-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/540/1351090.jpg',
    'foundation-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/573/1433544.jpg',
    'shrinking-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/610/1527402.jpg',
    'ted-lasso-2020': 'https://static.tvmaze.com/uploads/images/medium_portrait/634/1585930.jpg',
    'for-all-mankind-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/616/1541416.jpg',
    'silo-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/631/1577677.jpg',
    'the-morning-show-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/594/1485135.jpg',
    'dark-matter-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/633/1584721.jpg',
    'presumed-innocent-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/520/1301035.jpg',
    'chernobyl-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/193/482599.jpg',
    'band-of-brothers-2001': 'https://static.tvmaze.com/uploads/images/medium_portrait/80/201679.jpg',
    'the-wire-2002': 'https://static.tvmaze.com/uploads/images/medium_portrait/504/1260189.jpg',
    'the-sopranos-1999': 'https://static.tvmaze.com/uploads/images/medium_portrait/4/11341.jpg',
    'succession-2018': 'https://static.tvmaze.com/uploads/images/medium_portrait/453/1134275.jpg',
    'game-of-thrones-2011': 'https://static.tvmaze.com/uploads/images/medium_portrait/498/1245274.jpg',
    'veep-2012': 'https://static.tvmaze.com/uploads/images/medium_portrait/189/472887.jpg',
    'silicon-valley-2014': 'https://static.tvmaze.com/uploads/images/medium_portrait/215/538434.jpg',
    'barry-2018': 'https://static.tvmaze.com/uploads/images/medium_portrait/455/1138151.jpg',
    'the-leftovers-2014': 'https://static.tvmaze.com/uploads/images/medium_portrait/503/1259794.jpg',
    'true-detective-2014': 'https://static.tvmaze.com/uploads/images/medium_portrait/490/1226764.jpg',
    'mare-of-easttown-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/301/753981.jpg',
    'sharp-objects-2018': 'https://static.tvmaze.com/uploads/images/medium_portrait/156/391025.jpg',
    'big-little-lies-2017': 'https://static.tvmaze.com/uploads/images/medium_portrait/196/490640.jpg',
    'the-white-lotus-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/557/1393876.jpg',
    'the-last-of-us-2023': 'https://static.tvmaze.com/uploads/images/medium_portrait/563/1409008.jpg',
    'the-penguin-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/536/1340329.jpg',
    'schitt-s-creek-2015': 'https://static.tvmaze.com/uploads/images/medium_portrait/279/697623.jpg',
    'the-boys-2019': 'https://static.tvmaze.com/uploads/images/medium_portrait/619/1547768.jpg',
    'fleabag-2016': 'https://static.tvmaze.com/uploads/images/medium_portrait/192/482341.jpg',
    'the-marvelous-mrs-maisel-2017': 'https://static.tvmaze.com/uploads/images/medium_portrait/456/1141825.jpg',
    'fallout-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/599/1499142.jpg',
    'reacher-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/636/1591350.jpg',
    'the-bear-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/629/1574642.jpg',
    'shogun-2024': 'https://static.tvmaze.com/uploads/images/medium_portrait/506/1265637.jpg',
    'andor-2022': 'https://static.tvmaze.com/uploads/images/medium_portrait/564/1411766.jpg',
    'only-murders-in-the-building-2021': 'https://static.tvmaze.com/uploads/images/medium_portrait/652/1630933.jpg',
    'outlander-2014': 'https://static.tvmaze.com/uploads/images/medium_portrait/616/1541142.jpg',
    'laapataa-ladies-2023': 'https://upload.wikimedia.org/wikipedia/en/5/52/Laapataa_Ladies_poster.jpg',
    'homebound-2025': 'https://upload.wikimedia.org/wikipedia/en/f/f6/Homebound_%282025_film%29.jpg',
    'chak-de-india-2007': 'https://upload.wikimedia.org/wikipedia/en/0/0c/Chak_De%21_India.jpg',
    'kuch-kuch-hota-hai-1998': 'https://upload.wikimedia.org/wikipedia/en/0/07/Kuch_Kuch_Hota_Hai_poster.jpg',
    'rab-ne-bana-di-jodi-2008': 'https://upload.wikimedia.org/wikipedia/en/a/ab/Rab_Ne_Bana_Di_Jodi.jpg',
    'monica-o-my-darling-2022': 'https://upload.wikimedia.org/wikipedia/en/3/33/Monica%2C_O_My_Darling_poster.jpg',
    'jaane-jaan-2023': 'https://upload.wikimedia.org/wikipedia/en/b/bc/Jaane_Jaan_Poster.jpeg',
    'qala-2022': 'https://upload.wikimedia.org/wikipedia/en/8/89/Qala.jpeg',
    'ludo-2020': 'https://upload.wikimedia.org/wikipedia/en/a/af/Ludo_film_poster.jpg',
    'rrr-2022': 'https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg',
    'sardar-udham-2021': 'https://upload.wikimedia.org/wikipedia/en/5/5b/Sardar_Udham_poster.jpg',
    'jai-bhim-2021': 'https://upload.wikimedia.org/wikipedia/en/a/ad/Jai_Bhim_film_poster.jpg',
    'soorarai-pottru-2020': 'https://thumb.wikimedia.org/wikipedia/en/thumb/6/61/Soorarai_Pottru.JPG/330px-Soorarai_Pottru.JPG',
    'drishyam-2-2021': 'https://upload.wikimedia.org/wikipedia/en/3/3f/Drishyam_2.jpg',
    'shershaah-2021': 'https://upload.wikimedia.org/wikipedia/en/9/91/Shershaah_film_poster.jpg',
    'wake-up-dead-man-2025': 'https://upload.wikimedia.org/wikipedia/en/d/d9/WakeUpDeadMan_poster.jpg',
    'roma-2018': 'https://upload.wikimedia.org/wikipedia/en/8/85/Roma_theatrical_poster.png',
    'marriage-story-2019': 'https://upload.wikimedia.org/wikipedia/en/5/55/MarriageStoryPoster.png',
    'the-irishman-2019': 'https://upload.wikimedia.org/wikipedia/en/8/80/The_Irishman_poster.jpg',
    'all-quiet-on-the-western-front-2022': 'https://upload.wikimedia.org/wikipedia/en/c/c3/All_quiet_on_the_western_front_%282022_film%29.jpg',
    'society-of-the-snow-2023': 'https://upload.wikimedia.org/wikipedia/en/7/76/Society_of_the_Snow_poster.jpg',
    'klaus-2019': 'https://upload.wikimedia.org/wikipedia/en/2/26/Klaus_poster.jpeg',
    'guillermo-del-toro-s-pinocchio-2022': 'https://upload.wikimedia.org/wikipedia/en/4/4a/Pinocchio_%282022_animated_film%29.jpg',
    'kpop-demon-hunters-2025': 'https://upload.wikimedia.org/wikipedia/en/9/93/KPDHposter.jpeg',
    'frankenstein-2025': 'https://upload.wikimedia.org/wikipedia/en/9/94/Frankenstein_2025_film_poster.jpg',
    'train-dreams-2025': 'https://upload.wikimedia.org/wikipedia/en/5/58/Train_Dreams_poster.jpeg',
    'the-trial-of-the-chicago-7-2020': 'https://upload.wikimedia.org/wikipedia/en/c/c2/TrialChicago7poster.jpeg',
    'tick-tick-boom-2021': 'https://upload.wikimedia.org/wikipedia/en/9/91/Tick_Tick_Boom_Movie_poster.jpg',
    'coda-2021': 'https://upload.wikimedia.org/wikipedia/en/8/89/Coda_poster.jpeg',
    'wolfwalkers-2020': 'https://upload.wikimedia.org/wikipedia/en/6/60/Wolfwalkers.png',
    'killers-of-the-flower-moon-2023': 'https://upload.wikimedia.org/wikipedia/en/8/88/Killers_of_the_Flower_Moon_film_poster.jpg',
    'f1-2025': 'https://upload.wikimedia.org/wikipedia/en/3/38/F1_%282025_film%29.png',
    'tetris-2023': 'https://upload.wikimedia.org/wikipedia/en/b/b1/Tetris_poster.jpg',
    'sound-of-metal-2019': 'https://upload.wikimedia.org/wikipedia/en/1/11/Sound_of_Metal_poster.jpeg',
    'air-2023': 'https://upload.wikimedia.org/wikipedia/en/d/de/AirFilmPoster.png',
    'coco-2017': 'https://upload.wikimedia.org/wikipedia/en/9/98/Coco_%282017_film%29_poster.jpg',
    'soul-2020': 'https://upload.wikimedia.org/wikipedia/en/3/39/Soul_%282020_film%29_poster.jpg',
    'inside-out-2015': 'https://upload.wikimedia.org/wikipedia/en/0/0a/Inside_Out_%282015_film%29_poster.jpg',
    'ratatouille-2007': 'https://upload.wikimedia.org/wikipedia/en/5/50/RatatouillePoster.jpg',
    'the-banshees-of-inisherin-2022': 'https://upload.wikimedia.org/wikipedia/en/6/6e/The_Banshees_of_Inisherin.jpg',
    'dune-2021': 'https://upload.wikimedia.org/wikipedia/en/8/8e/Dune_%282021_film%29.jpg',
    'the-dark-knight-2008': 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg',
    'inception-2010': 'https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg',
    'interstellar-2014': 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg',
    'parasite-2019': 'https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png',
    '3-idiots-2009': 'https://upload.wikimedia.org/wikipedia/en/d/df/3_idiots_poster.jpg',
    'dangal-2016': 'https://upload.wikimedia.org/wikipedia/en/9/99/Dangal_Poster.jpg',
    'andhadhun-2018': 'https://upload.wikimedia.org/wikipedia/en/4/47/Andhadhun_poster.jpg',
    'tumbbad-2018': 'https://upload.wikimedia.org/wikipedia/en/4/41/Tumbbad_poster.jpg',
    'zindagi-na-milegi-dobara-2011': 'https://upload.wikimedia.org/wikipedia/en/1/17/Zindagi_Na_Milegi_Dobara.jpg',
    'queen-2013': 'https://upload.wikimedia.org/wikipedia/en/4/45/QueenMoviePoster7thMarch.jpg',
  };
  const plain = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
  const near = (a, b) => !a || !b || Math.abs(a - b) <= 1;
  const https = u => /^https:\/\//.test(u || '') ? u : null;

  // An exact title first, then one that only adds a subtitle ("Glass Onion: A Knives Out Mystery").
  const same = (name, t) => plain(name) === plain(t.title) ? 2 : plain(name).startsWith(plain(t.title) + ' ') ? 1 : 0;
  const best = (list, name, t) => list.map(x => [same(name(x), t), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0])[0]?.[1];

  async function tvmaze(t, get) {
    const r = await get('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(t.title));
    const hit = best(r.map(x => x.show).filter(s => s.image?.medium && s.premiered && near(+s.premiered.slice(0, 4), t.year)), s => s.name, t);
    return https(hit?.image.medium.replace('http:', 'https:'));
  }
  async function wikipedia(t, get) {
    const r = await get('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=8&prop=pageimages&piprop=thumbnail&pithumbsize=330&pilicense=any&gsrsearch='
      + encodeURIComponent(`${t.title} ${t.year || ''} ${t.type === 'movie' ? 'film' : 'TV series'}`));
    // Posters sit under /wikipedia/en/. A picture under /commons/ is something else with the same name, such as a song.
    const pages = Object.values(r.query?.pages || {}).filter(p => p.thumbnail?.source.includes('/wikipedia/en/')
      && near(+(p.title.match(/\((\d{4}) /)?.[1] || 0), t.year)).sort((a, b) => a.index - b.index);
    return https(best(pages, p => p.title.replace(/\s*\([^)]*\)$/, ''), t)?.thumbnail.source.split('?')[0]);
  }
  // null means nobody has one. Throws when somebody did not answer, so the question can be asked again.
  async function findCover(t, get) {
    let failed = null;
    for (const source of t.type === 'movie' ? [wikipedia] : [tvmaze, wikipedia]) {
      try { const u = await source(t, get); if (u) return u; } catch (e) { failed = e || true; }
    }
    if (failed) throw failed;
    return null;
  }

  // Which picture servers work on this phone's network. Some networks block one of them, TMDB's above all,
  // while everything else works. Two pictures in a row that fail, with none that loaded, count as blocked.
  const hostOf = u => { try { return new URL(u).hostname; } catch { return ''; } };
  function servers(down = {}, now = Date.now) {
    const bad = new Set(), hosts = new Map();
    const at = h => { if (!hosts.has(h)) hosts.set(h, { ok: 0, bad: down[h] > now() - 864e5 ? 2 : 0 }); return hosts.get(h); };
    const blocked = h => { const x = at(h); return !x.ok && x.bad >= 2; };
    return {
      blocked, hostOf,
      pick: urls => urls.find(u => u && !bad.has(u) && !blocked(hostOf(u))) || null,
      proven: u => at(hostOf(u)).ok > 0,
      loaded(u) { at(hostOf(u)).ok++; },
      failed(u) { const h = hostOf(u), was = blocked(h); if (!bad.has(u)) { bad.add(u); at(h).bad++; } return !was && blocked(h); }, // true when this one shows the server is blocked
      retry() { bad.clear(); hosts.clear(); down = {}; },
      // Remembered for a day, but only when another server worked, so a lost connection is not taken for a block.
      remember: () => [...hosts.values()].some(x => x.ok) ? Object.fromEntries([...hosts].filter(([h]) => blocked(h)).map(([h]) => [h, down[h] > now() - 864e5 ? down[h] : now()])) : down,
      list: () => [...hosts.keys()].map(h => ({ host: h, ok: at(h).ok, blocked: blocked(h) })).filter(x => x.ok || x.blocked)
    };
  }
  const api = { COVERS, findCover, servers };
  if (typeof module !== 'undefined') module.exports = api; else root.TT_COVERS = api;
})(this);
