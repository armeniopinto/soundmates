// Bakes an Apple Music 30-second preview + artwork URL for every song into meta.json,
// so phones don't have to look songs up one by one (Apple rate-limits that).
// Usage: node scripts/build-meta.js index.html meta.json   (resumable: skips songs already in meta.json)
const fs = require('fs');
const [, , htmlPath, outPath] = process.argv;
const BUDGET_MS = (+process.env.BUDGET_MIN || 320) * 60000, started = Date.now();
const html = fs.readFileSync(htmlPath, 'utf8');
const lists = [...html.matchAll(/const (RAW\w+) = `([\s\S]*?)`;/g)].map(m => m[2]);
const songs = [];
lists.forEach(r => r.split('\n').filter(l => l.split('|').length === 4).forEach(l => {
  const [artist, title] = l.split('|'); songs.push({ id: songs.length, artist, title });
}));
const out = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : {};
const norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const save = () => fs.writeFileSync(outPath, JSON.stringify(out));
(async () => {
  let done = 0, missing = 0;
  for (const s of songs) {
    if (out[s.id] && out[s.id].artist === s.artist && out[s.id].title === s.title) continue;
    if (Date.now() - started > BUDGET_MS) { console.log('time budget used up, stopping'); break; }
    const term = encodeURIComponent(s.artist.replace(/[*!]/g, '') + ' ' + s.title.replace(/\(.*?\)/g, ''));
    for (let attempt = 0; attempt < 8; attempt++) {
      let res;
      try { res = await fetch(`https://itunes.apple.com/search?term=${term}&entity=song&limit=10&country=GB`); }
      catch (e) { await sleep(10000); continue; }
      if (res.status === 403 || res.status === 429 || res.status >= 500) { console.log(`HTTP ${res.status}, waiting 60s`); await sleep(60000); continue; }
      const d = await res.json().catch(() => ({}));
      const a = norm(s.artist).slice(0, 5), t = norm(s.title.replace(/\(.*?\)/g, '')).slice(0, 6);
      const rs = (d.results || []).filter(r => r.previewUrl);
      const r = rs.find(r => norm(r.artistName).includes(a) && norm(r.trackName).includes(t)) || rs.find(r => norm(r.artistName).includes(a));
      if (r) { out[s.id] = { artist: s.artist, title: s.title, art: (r.artworkUrl100 || '').replace('100x100bb', '600x600bb'), preview: r.previewUrl }; done++; }
      else { missing++; }
      console.log(s.id, s.artist, '-', s.title, '=>', r ? r.artistName + ' - ' + r.trackName : 'NOT FOUND');
      break;
    }
    if (done % 10 === 0) save();
    await sleep(3200);
  }
  save();
  console.log(`DONE: ${Object.keys(out).length} of ${songs.length} songs have previews (${done} new, ${missing} not found)`);
})();
