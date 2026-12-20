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
