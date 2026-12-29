# Two Tickets

Movie and series picks for two people, with a tab each for **Abhi** and **Atrayee**.

- Every pick shows its cover, where it streams (India first, then any other country), its IMDb rating and its Rotten Tomatoes score.
- 15 picks a page, with dropdowns for type, genre, language and platform.
- **Watch Together** picks movies neither of you has seen: it leans on what both rate highly and drops what either would dislike.
- **Rare Finds** (teal) lists about 155 movies and series in 34 languages, documentaries and anime included, that critics loved but few people saw: festival and national award winners, near-perfect critics' scores, regulars on critics' hidden-gem lists. It shows the ones neither of you has seen, best fit for you both first, with the award or praise on each ticket.
- **Search** at the top finds any movie or series (every title with the TMDB key, the ones in the app without it) and marks it **Seen it**, with stars, or **Watch next**, for the tab you are on.
- Tap a title for its story, cast and director or creator (with the TMDB key), and five similar titles neither of you has watched: TMDB's suggestions first, then the closest in the app's own list.
- Picks run from highest match to lowest, with the match shown on each ticket, and re-sort with every rating. **Sort** can switch to highest rated (IMDb and Rotten Tomatoes together; titles with no ratings yet go last), latest releases, year or oldest first.
- A pie chart at the bottom of each tab shows which genres that person leans towards, from their ratings. Watch Together shows both.
- **Seen it** asks for a rating out of 5. That marks the title as watched and re-sorts that person's picks. The two tabs learn separately.
- **Watch next** saves a title. Later the page asks "Did you watch it?" (after 3 hours for a movie, 2 days for a series).
- In the Claude version, **Find new picks with Claude** adds titles that are not on the list, and **Check ratings** looks up one title.

## Files

| File | What it does |
|---|---|
| `index.html` | Page and styles |
| `app.js` | Tabs, saving, prompts to Claude |
| `engine.js` | The learning: turns ratings into tag weights and scores every unseen title |
| `live.js` | The live search: every released movie and series on TMDB, with scores from OMDb |
| `titles.js` | Starter list of 152 titles, used until a TMDB key is added |
| `rare.js` | The Rare Finds list: about 155 critically acclaimed movies and series in 34 languages that never went mainstream, with the award or praise behind each |
| `covers.js` | Addresses of the cover images, and the lookup for new titles. The pictures themselves are not in this repository: they load online, and when a network blocks one source the next is used |
| `merge.js` | Combines copies of the ratings: the newer change to a title wins |
| `ratings.json` | Both people's ratings |
| `tools/sync.js` | Morning sync between `ratings.json` and the Claude version |
| `android/` | Android app: shows the same page, packed inside the APK |
| `test/` | `node --test test/*.test.js`, plus a start-up test for the Android app |

## Where it runs

There are two versions: the Android app, and a Claude artifact that has a shared database and access to Claude.
The Claude version cannot show covers, because its page blocks pictures from other sites.

### Searching everything

With a free TMDB key added under **Setup and sync**, the Android app recommends from every released movie and series on TMDB, in any language and from any country.
It starts with what TMDB says goes with each highly rated title, then keeps paging through everything that fits the filters.
A free OMDb key (1,000 look-ups a day) adds the IMDb and Rotten Tomatoes scores.
Both keys stay on the phone. Search results are not stored in this repository; only titles somebody rates, saves or turns down are.

### How ratings are shared

`ratings.json` in this repository holds everybody's ratings, so **anyone who can see the repository can read them**.

- The Android app loads it every time it opens, so a new install starts with both people's ratings.
- **Sync** at the top does the same on demand. With a GitHub key added in the Sync section, the app also saves each new rating to it within seconds. Without one, new ratings stay on that phone. Use a fine-grained key limited to this repository, with Contents: Read and write. It is stored on the phone only.
- A scheduled Claude task runs every morning and copies changes both ways between `ratings.json` and the Claude version.

### Android app

Download `TwoTickets.apk` from the latest entry under **Releases**. Every push to `main` that changes the app builds it, tries it on an emulator and adds a release.
The app checks for a newer release when it opens and offers it; **Check for updates** at the bottom asks right away. Android asks for permission the first time. After that, on Android 12 or newer, updates install by themselves when you leave the app.
It has no access to Claude, so a new title is added by picking its type and genre.
`android/app/sideload.keystore` is public on purpose, so each build installs over the last. Install only APKs you built, and make a private key before publishing to a store.

## Where the starter ratings come from

Read in December 2026 from published lists by What's on Netflix, Rotten Tomatoes, IMDb, Man of Many, FandomWire, Mental Floss, Comic Basics and Android Authority.
Some of those lists are older than others, and some scores are for one season.
Ratings that were not looked up are named as approximate when you tap a title. Column 7 in `titles.js` records which is which.
Streaming homes in the starter list mostly follow who makes or carries the title in India and were not checked one by one.

The font is Glacial Indifference, copyright 2015 Alfredo Marco Pradil, under the [SIL Open Font License 1.1](https://scripts.sil.org/OFL); the full licence is inside the font file.
