// Builds alpha/index.html (Soundmates Alpha Gen: 2010s & 2020s, themed for under-20s) from the main index.html.
// Re-run after changing index.html so fixes carry over:  node scripts/make-alpha.js
// Song IDs are positions, so only ever ADD songs at the end of alpha/songs-*.txt files.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
let html = fs.readFileSync(path.join(root, "index.html"), "utf8").replace(/\r\n/g, "\n");

/* ---------- songs ---------- */
// Explicit titles are left out: some players will be under 13
const BLOCK = /fuck|f\*\*k|nigga|bitch|shit|\bwap\b|^s&m$|sexy and i know|drunk in love|fukumean|pillowtalk/i;
// The same song twice = same title (ignoring brackets) and at least one artist in common
const nz = s => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const artists = a => a.split(/ ft\. | feat\. |, | & | x /i).map(nz).filter(Boolean);
const seen = {}, out = { 10: [], 20: [] };
let dropped = 0;
["songs-2010s.txt", "songs-2020s.txt"].forEach(f => fs.readFileSync(path.join(root, "alpha", f), "utf8").split(/\r?\n/).forEach(line => {
  const p = line.split("|"); if (p.length !== 4) return;
  const [artist, title, year] = p, y = +year, t = nz(title.replace(/\(.*?\)/g, "")), as = artists(artist);
  const dup = (seen[t] || []).some(prev => prev.some(x => as.includes(x)));
  if (y < 2010 || y > 2026 || BLOCK.test(title) || dup) { dropped++; return; }
  (seen[t] = seen[t] || []).push(as); out[y < 2020 ? 10 : 20].push(line.replace(/`/g, "'"));
}));
console.log(`2010s: ${out[10].length}, 2020s: ${out[20].length}, skipped: ${dropped}`);

const start = html.indexOf("const RAW80 = `"), endMarker = "[[RAW80, 80], [RAW90, 90], [RAW80B, 80], [RAW90B, 90]]";
const end = html.indexOf(endMarker);
if (start < 0 || end < 0) throw new Error("song blocks not found");
html = html.slice(0, start) + "const RAW10 = `" + out[10].join("\n") + "`;\nconst RAW20 = `" + out[20].join("\n") + "`;\n\nconst SONGS = [];\n" +
  "[[RAW10, 10], [RAW20, 20]]" + html.slice(end + endMarker.length);

/* ---------- text and logic swaps ---------- */
function swap(from, to, all = true) {
  if (!html.includes(from)) throw new Error("not found: " + from.slice(0, 80));
  html = all ? html.split(from).join(to) : html.replace(from, to);
}
function swapBlock(startStr, endStr, to) {
  const a = html.indexOf(startStr), b = html.indexOf(endStr, a);
  if (a < 0 || b < 0) throw new Error("block not found: " + startStr);
  html = html.slice(0, a) + to + html.slice(b + endStr.length);
}
const URL_ = "https://soundmates.armeniopinto.com/alpha/";
swap("<title>Soundmates · Swipe the 80s &amp; 90s</title>", "<title>Soundmates Alpha Gen · Swipe the 10s &amp; 20s</title>");
swap(`content="Swipe through 80s and 90s songs, drop the beats you don't love, and make your Music Fingerprint."`, `content="Swipe 2010s and 2020s bangers, drop the mid ones, and get your music aura."`);
swap(`<meta property="og:title" content="Soundmates">`, `<meta property="og:title" content="Soundmates Alpha Gen">`);
swap(`content="Swipe 80s &amp; 90s songs, make your Music Fingerprint, and see if we're Soundmates."`, `content="Swipe 10s &amp; 20s songs, get your music aura, and see if we're Soundmates."`);
swap("https://soundmates.armeniopinto.com/og.png", URL_ + "og.png");
swap(`<meta property="og:url" content="https://soundmates.armeniopinto.com/">`, `<meta property="og:url" content="${URL_}">`);
swap(`content="#140c24"`, `content="#07070d"`);
swap("font-size='90'>📼</text>", "font-size='90'>⚡</text>");
swap(`<div class="ph">📼</div>`, `<div class="ph">⚡</div>`);
swap("family=Righteous&family=Inter", "family=Righteous&family=Unbounded:wght@600;800;900&family=Inter");

// Home
swap(`<h1 class="logo">SOUNDMATES<sup class="beta">BETA</sup></h1>`, `<div class="thanks">🙌 Huge thanks to our testers: the kids in Exminster and Winkleigh!</div>\n  <h1 class="logo">SOUNDMATES</h1><div class="gen">ALPHA GEN</div>`);
swap(`<p class="tag">Swipe the 80s &amp; 90s. Find your Soundmate. 🎶</p>`, `<p class="tag">Swipe the 10s &amp; 20s. Find your Soundmate. ⚡</p>`);
swap(`<p class="dedication">For Kylan, with love <span>♥</span></p>`, `<p class="aura" id="auraHome"></p>`);
swap(`<button data-d="80">80s</button><button data-d="90">90s</button>`, `<button data-d="10">10s</button><button data-d="20">20s</button>`);
swap(`<p>One song at a time.<br>Swipe right if it's a yes.</p>`, `<p>One song at a time.<br>Swipe right if it slaps.</p>`);
swap(`<p>Two songs. Drop one.<br>Keep going till you're tired.</p>`, `<p>Two songs. Drop the mid one.<br>Keep going till you're done.</p>`);
swap(`Make yours, share it, and see who you match.`, `Get your music aura. Share it. See who you match.`);
swap(`<span class="pill" id="datingCount">0 rated</span>`, `<span class="pill" id="datingCount">0 rated</span><span class="pill aurapill" id="auraPill">✨ 0</span>`);
swap(`<span class="pill" id="dropCount">Round 1</span>\n    <span class="pill" style="visibility:hidden">.</span>`, `<span class="pill" id="dropCount">Round 1</span>\n    <span class="pill aurapill" id="auraPill2">✨ 0</span>`);
swap(`Drop one 🎤</h2>`, `Drop the mid one 🎤</h2>`);
swap(`I'm tired · make my fingerprint 🫆`, `I'm done · show my aura 🫆`);

swapBlock("const GENRES = {", "};\n", `const GENRES = {
  pop: ["Pop", "#ff2e93", "Pop Main Character"], hiphop: ["Hip-Hop & Rap", "#ffd23f", "Bars Only"],
  rnb: ["R&B", "#ff8fd1", "Late-Night R&B Mood"], dance: ["Dance", "#39ff88", "Dancefloor Menace"],
  edm: ["EDM", "#4d7cff", "Drop Chaser"], indie: ["Indie", "#00e5ff", "Indie Film Soundtrack"],
  alt: ["Alt & Bedroom Pop", "#b967ff", "Bedroom-Pop Brain"], rock: ["Rock & Emo", "#ff6b35", "Mosh-Pit Energy"],
  kpop: ["K-Pop", "#ff5ec4", "K-Pop Stan"], latin: ["Latin", "#ffa62b", "Reggaeton Royalty"],
  afro: ["Afrobeats", "#06d6a0", "Afrobeats Aura"], country: ["Country", "#c2a36b", "Yeehaw Agenda"]
};
`);
swapBlock("const VERDICTS = [", "];\n", `const VERDICTS = [
  [0, "Opposite Universes", "🌌", "Your playlists have never met. They never will."],
  [15, "Negative Aura", "💀", "Someone's getting kicked off the aux."],
  [30, "Kinda Mid", "😐", "It's giving… polite nodding."],
  [45, "Lowkey Vibing", "🎧", "One earbud each. It works."],
  [60, "Same Group Chat", "💬", "You'd send each other songs. And actually listen."],
  [75, "Main Character Duo", "✨", "Your playlist could soundtrack a film."],
  [90, "Soundmates", "💞", "Same song stuck in both your heads. No cap."]
];
`);
swap(`<span>🌏 Antipodes</span>`, `<span>🌌 Opposites</span>`);
swapBlock("const LIKE_MSG = [", "];", `const LIKE_MSG = ["It slaps 🔥", "W song 🏆", "Ate. No crumbs 💅", "Certified banger 🚨", "Added to the vibe 💖", "Main character song ✨"];`);
swapBlock("const NOPE_MSG = [", "];", `const NOPE_MSG = ["Mid 😐", "L song 📉", "Not the vibe 🙅", "Skipped ⏭️", "It's giving… nothing 💀"];`);
swapBlock("const DROP_MSG = [", "];", `const DROP_MSG = ["Dropped 🎤", "Off the playlist ✂️", "Bye 👋", "Ratio'd 📉", "Not today 🙅"];`);

// Storage keys: separate from Soundmates on the same site
swap(`"soundmates.`, `"soundmatesalpha.`);
swap("seededShuffle(pool(), 1987)", "seededShuffle(pool(), 2016)");

// Decades
swap("SONGS[id].dec === 80 ?", "SONGS[id].dec === 10 ?");
swap(`lean > .65 ? " · 80s at Heart" : lean < .35 ? " · 90s Kid" : " · Decade-Hopper"`, `lean > .65 ? " · 10s Throwback" : lean < .35 ? " · 20s Native" : " · Era-Hopper"`);
swap(`"80s " + a + "%"`, `"10s " + a + "%"`);
swap(`"90s " + (100 - a) + "%"`, `"20s " + (100 - a) + "%"`);
swap(`function favHTML(p, label80 = "80s", label90 = "90s")`, `function favHTML(p, label80 = "10s", label90 = "20s")`);
swap("favourites(p, 80), f90 = favourites(p, 90)", "favourites(p, 10), f90 = favourites(p, 20)");
swap("favourites80s: favourites(P, 80, 20)", "favourites2010s: favourites(P, 10, 20)");
swap("favourites90s: favourites(P, 90, 20)", "favourites2020s: favourites(P, 20, 20)");
swap(`app: "Soundmates"`, `app: "Soundmates Alpha Gen"`);
swap("${sec(80)}\\n\\n${sec(90)}", "${sec(10)}\\n\\n${sec(20)}");
swap("Soundmates favourites", "Soundmates Alpha Gen favourites");
swap(`"-80s-90s-favourites.txt"`, `"-10s-20s-favourites.txt"`);
swap(`favHTML(other, "80s", "90s")`, `favHTML(other, "10s", "20s")`);
swap("Pick 80s, 90s or Both, then a game.", "Pick 10s, 20s or Both, then a game.");

/* ---------- look: neon on near-black, bold type, more motion ---------- */
swap("</style>", `/* ---- SoundmatesAlpha theme ---- */
:root{--bg:#07070d;--panel:#14141f;--panel2:#1b1b2a;--pink:#ff2e93;--cyan:#00e5ff;--yellow:#c6ff00;--green:#39ff88;--text:#ffffff;--muted:#a3a3bd}
body{background:var(--bg);background-image:none}
body::before{content:"";position:fixed;inset:-20%;z-index:-1;pointer-events:none;
  background:radial-gradient(circle at 20% 20%,#ff2e9355 0,transparent 35%),radial-gradient(circle at 80% 30%,#00e5ff44 0,transparent 35%),radial-gradient(circle at 50% 90%,#c6ff0033 0,transparent 40%);
  filter:blur(30px);animation:blobs 18s ease-in-out infinite alternate}
@keyframes blobs{to{transform:translate(4%,-3%) rotate(8deg) scale(1.08)}}
h1,h2,h3,.disp,.persona,.verdict,.score,.stamp,.vs{font-family:Unbounded,Inter,sans-serif;font-weight:800;letter-spacing:-.5px}
.logo{font-weight:900;font-size:clamp(30px,9.5vw,48px);background:linear-gradient(90deg,var(--pink),var(--yellow),var(--cyan));-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 0 22px rgba(198,255,0,.35))}
.gen{display:table;margin:2px auto 12px;font-family:Unbounded,Inter,sans-serif;font-weight:900;font-size:14px;letter-spacing:3px;color:#07070d;background:var(--yellow);border-radius:8px;padding:4px 10px 4px 13px;box-shadow:0 0 18px rgba(198,255,0,.45)}
.thanks{text-align:center;font-weight:800;font-size:14px;line-height:1.35;color:#07070d;background:linear-gradient(90deg,var(--yellow),var(--cyan));border-radius:14px;padding:10px 14px;margin:4px 0 6px;box-shadow:0 0 22px rgba(198,255,0,.3)}
.aura{text-align:center;font-family:Unbounded,Inter,sans-serif;font-weight:800;font-size:15px;color:var(--yellow);margin:0 0 20px;min-height:20px;text-shadow:0 0 14px rgba(198,255,0,.5)}
.aurapill{color:var(--yellow);font-weight:800;transition:transform .2s}
.aurapill.pop{animation:auraPop .45s ease}
@keyframes auraPop{40%{transform:scale(1.35);color:#fff}}
.seg button.on{background:linear-gradient(135deg,var(--pink),#7b2cff)}
.mode{border:1px solid #ffffff14}
.mode.a{background:linear-gradient(135deg,#4a0f35,#14141f)}
.mode.b{background:linear-gradient(135deg,#06324a,#14141f)}
.mode.c{background:linear-gradient(135deg,#2f4200,#14141f)}
.mode h2{font-size:24px}
.card{border:1px solid #ffffff1a}
.stamp{font-size:28px}
.stamp.like{color:var(--yellow)}
.act.yes{color:var(--yellow);border-color:#c6ff0066}
.bigbtn{background:linear-gradient(135deg,var(--pink),#7b2cff);font-family:Unbounded,Inter,sans-serif;font-weight:800;font-size:15px}
.bigbtn.ghost{background:var(--panel);font-family:Inter,sans-serif;font-size:16px}
.bigbtn.cy{background:linear-gradient(135deg,var(--yellow),var(--cyan));color:#07070d}
input[type=text],textarea{background:#07070d}
.friends button{background:#07070d}
.bars .t{background:#07070d}
.vs{background:var(--yellow);color:#07070d}
.score{background:linear-gradient(90deg,var(--pink),var(--yellow));-webkit-background-clip:text;background-clip:text}
.meter{background:linear-gradient(90deg,#4d7cff,#7b2cff,#ff2e93,#c6ff00)}
.fx{position:fixed;z-index:60;pointer-events:none;font-size:30px;animation:fx 1s ease-out forwards}
@keyframes fx{to{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(.6);opacity:0}}
@media (prefers-reduced-motion:reduce){body::before,.fx,.aurapill.pop{animation:none}.fx{display:none}}
</style>`);

/* ---------- extras: aura points, haptics, emoji bursts ---------- */
const lastScript = html.lastIndexOf("</script>");
html = html.slice(0, lastScript) + `
/* ---------- Alpha extras: aura points, haptics, emoji bursts ---------- */
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
let AURA = +localStorage.getItem("soundmatesalpha.aura") || 0;
function showAura(pop) {
  ["#auraPill", "#auraPill2"].forEach(s => { const el = $(s); if (!el) return; el.textContent = "✨ " + AURA; if (pop) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } });
  $("#auraHome").textContent = AURA ? "✨ " + AURA + " aura" : "";
}
function addAura(n) { AURA += n; localStorage.setItem("soundmatesalpha.aura", AURA); showAura(true); }
function burst(emoji, n = 9) {
  const x = innerWidth / 2, y = innerHeight * .45;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"); s.className = "fx"; s.textContent = emoji;
    s.style.left = x + "px"; s.style.top = y + "px";
    s.style.setProperty("--dx", (Math.random() * 260 - 130) + "px"); s.style.setProperty("--dy", (-120 - Math.random() * 220) + "px"); s.style.setProperty("--r", (Math.random() * 120 - 60) + "deg");
    document.body.appendChild(s); setTimeout(() => s.remove(), 1100);
  }
}
const _decide = decide;
decide = (song, right) => { buzz(right ? [12, 40, 12] : 18); if (right) burst(pick(["💖", "🔥", "✨", "💅"])); addAura(right ? 10 : 5); _decide(song, right); };
const _dropSide = dropSide;
dropSide = (side, el) => {
  if (el.classList.contains("dropped")) return;
  buzz(25); addAura(15); _dropSide(side, el);
  if (B.streak === 3) { burst("🔥", 12); toast("🔥 3-win streak. It's giving champion."); }
};
const _updateHome = updateHome;
updateHome = () => { if (!ratedCount(P) && AURA) { AURA = 0; localStorage.setItem("soundmatesalpha.aura", 0); } showAura(false); _updateHome(); };
showAura(false);
` + html.slice(lastScript);

fs.mkdirSync(path.join(root, "alpha"), { recursive: true });
fs.writeFileSync(path.join(root, "alpha", "index.html"), html);
console.log("wrote alpha/index.html");
