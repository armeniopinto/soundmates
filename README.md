# Soundmates (beta)

Swipe the 80s & 90s. Find your Soundmate. Live at <https://soundmates.armeniopinto.com>.

- **Music Dating**: one song at a time; swipe right to like, left to pass.
- **Drop Beat**: two songs; drop one, the other stays for the next round.
- **Music Fingerprint**: your genres, decade lean and top songs. Share it as a link or file, or share your favourites as a text list.
- **Compare**: open someone's fingerprint link to get a match score, from *Antipodes* to *Soundmates*.

## How it works

- One static page (`index.html`), with no server and no accounts. Each person's picks stay in their browser's `localStorage`.
- A fingerprint is packed into the link after `#fp=`, so it never reaches the server.
- Song IDs are their position in the song lists. **Only add songs at the end** (in a new `RAW…` block) so old fingerprint links keep working.
- `meta.json` holds Apple Music preview and artwork URLs. The **Bake song previews** GitHub Action rebuilds it whenever `index.html` changes, or when you run it by hand from the Actions tab. If a song is missing from it, the page looks the song up live.

## Soundmates Alpha Gen (test)

A 2010s & 2020s version themed for under-20s, at <https://soundmates.armeniopinto.com/alpha/>.

- `alpha/index.html` is **generated**: edit `index.html` or `alpha/songs-*.txt`, then run `node scripts/make-alpha.js`.
- Only add songs at the end of `alpha/songs-*.txt`. The script skips explicit titles, duplicates, and years outside 2010–2026.
- Picks are saved under `soundmatesalpha.*`, so the two apps never share history on the same phone.
- To remove the test, delete the `alpha/` folder and `scripts/make-alpha.js`.

## Ideas for later

- **More decades (00s, 10s, 20s), chosen from the user's age range.** As an option next to the decade presets, ask the user their age range (for example 18–24, 25–34, 35–44, 45–54, 55+). Turn it into the decades when they were roughly 10 to 30, which is when most people's favourite music comes from, and pre-select those decades. The user can still change the decade choice. Asking for a range, not an exact age, is friendlier and still enough. Notes:
  - Add the new songs at the end, in new `RAW…` blocks, one decade at a time.
  - Swap the 80s/90s decade bar for a chart that handles any number of decades. The `d80`/`d90` keys in the taste vector would then come from each song's decade.
  - Matching should only count songs and decades both people have played. That way, one person playing 1985–1995 and another 1990–2010 still get a fair score.
  - Keep a shared song order per decade, so two people who pick the same decades rate the same songs.
