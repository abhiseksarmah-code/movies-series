# Two Tickets

Movie and series picks for two people, with a tab each for **Abhi** and **Atrayee**.

- Every pick shows its cover, where to stream it in the UAE, its IMDb rating and its Rotten Tomatoes score.
- 15 picks a page, with dropdowns for type, genre, language and platform.
- **Watch Together** picks movies neither of you has seen: it leans on what both rate highly and drops what either would dislike.
- **Seen it** asks for a rating out of 5. That marks the title as watched and re-sorts that person's picks. The two tabs learn separately.
- **Watch next** saves a title. Later the page asks "Did you watch it?" (after 3 hours for a movie, 2 days for a series).
- In the Claude version, **Find new picks with Claude** adds titles that are not on the list, and **Check ratings** looks up one title.

## Files

| File | What it does |
|---|---|
| `index.html` | Page and styles |
| `app.js` | Tabs, saving, prompts to Claude |
| `engine.js` | The learning: turns ratings into tag weights and scores every unseen title |
| `titles.js` | Starter list of 152 titles, one line each |
| `covers.js` | Addresses of the cover images, and the lookup for new titles. The pictures themselves are not in this repository |
| `merge.js` | Combines copies of the ratings: the newer change to a title wins |
| `ratings.json` | Both people's ratings |
| `tools/sync.js` | Morning sync between `ratings.json` and the Claude version |
| `android/` | Android app: shows the same page, packed inside the APK |
| `test/` | `node --test test/*.test.js`, plus a start-up test for the Android app |

## Where it runs

There are two versions: the Android app, and a Claude artifact that has a shared database and access to Claude.
The Claude version cannot show covers, because its page blocks pictures from other sites.

### How ratings are shared

`ratings.json` in this repository holds everybody's ratings, so **anyone who can see the repository can read them**.

- The Android app loads it every time it opens, so a new install starts with both people's ratings.
- **Sync** at the top does the same on demand. With a GitHub key added in the Sync section, the app also saves each new rating to it within seconds. Without one, new ratings stay on that phone. Use a fine-grained key limited to this repository, with Contents: Read and write. It is stored on the phone only.
- A scheduled Claude task runs every morning and copies changes both ways between `ratings.json` and the Claude version.

### Android app

Download `TwoTickets.apk` from the latest entry under **Releases**. Every push to `main` that changes the app builds it, tries it on an emulator and adds a release.
The app checks for a newer release when it opens and offers it; **Check for updates** at the bottom asks right away. Android asks for permission the first time. After one update through the app, on Android 12 or newer, later ones install by themselves when you leave the app.
It has no access to Claude, so a new title is added by picking its type and genre.
`android/app/sideload.keystore` is public on purpose, so each build installs over the last. Install only APKs you built, and make a private key before publishing to a store.

## Where the starter ratings come from

Read in December 2026 from published lists by What's on Netflix, Rotten Tomatoes, IMDb, Man of Many, FandomWire, Mental Floss, Comic Basics and Android Authority.
Some of those lists are older than others, and some scores are for one season.
Ratings that were not looked up are named as approximate when you tap a title. Column 7 in `titles.js` records which is which.
Streaming homes mostly follow who makes or carries the title in the UAE and were not checked one by one.
