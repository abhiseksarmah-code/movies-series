# Two Tickets

Movie and series picks for two people, with a tab each for **Abhi** and **Atrayee**.

- Every pick shows where to stream it in the UAE, its IMDb rating and its Rotten Tomatoes score.
- **Watch next** saves a title. Later the page asks "Did you watch it?" (after 3 hours for a movie, 2 days for a series).
- Rating a title out of 5 marks it as watched and re-sorts that person's picks straight away. The two tabs learn separately.
- **Find six new picks** asks Claude to read that person's ratings, search the web and add titles that are not on the list.
- **Check ratings** looks up the current ratings and UAE streaming home for one title.

## Files

| File | What it does |
|---|---|
| `index.html` | Page and styles |
| `app.js` | Tabs, saving, prompts to Claude |
| `engine.js` | The learning: turns ratings into tag weights and scores every unseen title |
| `titles.js` | Starter list of 152 titles, one line each |
| `test/engine.test.js` | Run with `node --test test/*.test.js` |

## Where it runs

The full version is published as a Claude artifact, which gives it a shared database and access to Claude.
Opened from this folder instead, it still recommends and learns, but ratings stay in that one browser and the two Claude buttons are hidden.
No ratings or viewing history are stored in this repository.

## Where the starter ratings come from

Read in December 2026 from published lists by What's on Netflix, Rotten Tomatoes, IMDb, Man of Many, FandomWire, Mental Floss, Comic Basics and Android Authority.
Some of those lists are older than others, and some scores are for one season.
Ratings that were not looked up are marked "about" in the app. Column 7 in `titles.js` records which is which.
Streaming homes mostly follow who makes or carries the title in the UAE and were not checked one by one.
