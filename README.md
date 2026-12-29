# Pu Letkhoneh Sonlepahte

The Pu Letkhoneh Sonlepah family's own site. Between occasions the home page is the **family page**, where anyone can leave a message. For each occasion through the year (festivals, anniversaries, birthdays) the home page opens that occasion's own page. An occasion ends after 2 days, the day itself and the day after. The home page is then the family page again, and the occasion is kept, whole, under **Memories**.

It is a static site with no build step, made for GitHub Pages: **Settings > Pages > Deploy from a branch > main, / (root)**.

## Try it on a computer

Run `python3 -m http.server` in this folder and open `http://localhost:8000`. It talks to the family's real sheet unless `sheetUrl` in `js/config.js` is empty. On localhost with no `sheetUrl`, wishes are kept only in that browser.

## Where wishes are saved

GitHub Pages cannot store anything, so wishes go to a private Google Sheet through a small script, `google-sheet/Code.gs`.

- Messages from the family page go to the tab **Family 2027** (`event` in `js/config.js`).
- Every occasion has its own tab. The site sends the occasion's name with every request (`event` in its own `js/config.js`), and the script makes the tab when the first wish arrives: `new-year-2027` becomes **New Year 2027**. The occasion must be listed in the tab **Occasions**.
- The tab **Occasions** says what the script accepts. Each row has the occasion's name (`words-with-dashes-2027`), its last day (new wishes stop when that day ends in India, empty means no end) and a tick for taking wishes. Changes there work within about a minute, with no new version of the script.
- **To pause new wishes and hearts**, untick the occasion in that tab. Everything already there can still be read.
- At most 30 wishes a minute and 150 an hour are taken, over all occasions together.
- What counts as a phone number, email address or link is written twice, in `google-sheet/Code.gs` and in `js/wishes.js`. Keep them the same.
- The script remembers each tab, so it still finds one that was renamed. If a tab that was in use is deleted, the script answers with an error instead of an empty list. The site then says the wishes did not load, and phones keep the copies they have. Bring the tab back with **File > Version history** in the sheet. Only if it was deleted on purpose, run `forgetDeletedTabs` once in the script editor.
- To remove a wish, delete its row. It leaves the site within about a minute. People can delete their own wish from the phone that sent it.
- After changing the script, run `setup` once, then use **Deploy > Manage deployments > Edit > New version**, so the address stays the same.

## Backups, and moving to another sheet

- The sheet is the only full copy of the wishes. After each occasion, download it with **File > Download > Microsoft Excel** and keep the file private: the Key column lets anyone delete wishes. Never put wishes in this repository, which is public and keeps its history.
- When filling a new sheet from a copy, keep every column. Without ID and Key, people can no longer delete their own wishes.
- Fill the new sheet and deploy its script first. Only then put the script's new address in `js/config.js` of the home page and of **every** occasion's folder. A phone that reaches an empty sheet replaces its saved copy with an empty one.

## Adding a new occasion

The family page is never changed for an occasion. Each occasion lives in its own folder.

1. Copy `new-year-2027/` to a folder named after the occasion, such as `easter-2027/`. In its `index.html`, set `data-at` to the folder's name.
2. Change it for the occasion: `event` and the words in `js/config.js`, the texts in `index.html`, `js/goals.js`, `js/card.js` and `js/ink.js`, the line shown once it is a memory, the scene and the opening. Keep the walkthrough: a new `event` shows it once to everyone again, so check that the words in `js/tour.js` fit the new scene. No candle button.
3. Add it to the list in `js/now.js` with the date it may first show and its day. It ends by itself after 2 days. Add `days` only when an occasion should last longer or shorter.
4. Add a picture and a link for it at the top of Memories in the home page's `index.html`, and put the picture's address in `data-src`, so it loads only when Memories is opened. In `sw.js`, add the folder to `OWN` and its files (not the picture) to `FILES`, in place of the files of the occasion before it. The home page only shows once the occasion is over, so the link never appears early.
5. In the Google Sheet, add a row for it to the tab **Occasions**, with the same last day as in `js/now.js`. Without it the page says wishes are not open yet.
6. Raise the number in the cache name in `sw.js`. Do this with every change to the site, however small: phones keep the version they have until it changes.

### The link preview

The preview an app like WhatsApp shows for the site's address follows the occasion that is on. A small job on GitHub (`.github/workflows/preview.yml`) runs `tools/preview.js` just after midnight in India and after every change to `main`, and copies the title, words and picture (`og:` lines) from the occasion's `index.html` into the home page's. So give each occasion its own `og:` lines and picture.

- `main` must be the repository's default branch, or the nightly run does not happen.
- GitHub stops nightly runs after 60 days without any change to the repository. Turn it on again under **Actions > Link preview**.
- Previews already sent in a chat don't change, and apps may keep an old one for a while.

To see a change of page before its day, move the clock of a test browser.

## Getting wishes written, delivered and found

Keep these for a new occasion too:

- The walkthrough ends on leaving a wish. Its words are in `js/tour.js`.
- "Tell <name>" shares a short note with the link. The note is in `tellThem` in `js/wishes.js`: change "New Year wish" for each occasion.
- `js/names.js` decides whose wish is whose. It ignores titles such as Pu and Pi; add others to its list.
- The close-up and the writing each add a step to the browser history, so the phone's Back button closes them and stays on the site.

## Keeping it usable for everyone

Keep these when changing a page or copying it for a new occasion:

- `App.say('…')` speaks to a screen reader. Use it for anything only shown by the scene.
- `App.focusOn(element)` puts a keyboard or screen reader somewhere sensible after a page changes or a button goes away.
- The Pause button beside the hill stops the scene. Check `App.resting()` before starting a new effect, so it also stays off with reduced motion.
- The home page scrolls by itself (`tall`) when it does not fit the screen. Two fingers on the words enlarge the page, and on the hilltop they bring the scene closer.
- Fireworks must stay under 3 flashes a second.

## Keeping it quick and light

Keep these for a new occasion too:

- The site opens from the files already on the phone (`sw.js`), so it opens on a bad signal. A new version is fetched while the site is open and shows on the visit after. Wishes are always loaded live.
- Scripts are marked `defer`, so they download together. `three.min.js` is `async`: the site must open without it. `js/now.js` and `js/theme.js` have neither, because they run before the page shows.
- The offline copy is made after the opening (`js/install.js`). It holds the family page and the newest occasion. A past occasion is kept once it is opened, until the next version.
- The scene is drawn about 30 times a second behind another page and twice a second while it is paused. If you add something to the scene that moves by itself, without a GSAP tween, add it to `moving` in `js/scene.js`.

## Files

| File | Controls |
| --- | --- |
| `index.html` | text and page structure |
| `css/site.css` | colours, type and layout |
| `js/now.js` | which occasion is on, from when, and when it ends |
| `js/config.js` | the sheet's address, the tab for messages and the golden lantern's message |
| `js/app.js` | loading, themes and page changes |
| `js/scene.js` | the cross, hills, sky, named lanterns and dust |
| `js/paper.js` | the lit paper of a lantern |
| `js/touch.js` | touch play on the home page, and chimes |
| `js/wishes.js` | the form, lighting a lantern, and reading wishes |
| `js/store.js` | saving, loading and deleting wishes |
| `js/home.js` | short messages, the valley's lamps and the golden lantern |
| `js/ink.js` | saving or sharing a finger-written name |
| `js/card.js` | sharing a wish as a picture |
| `js/lanterns.js` | the sky of wish lanterns |
| `js/tour.js` | the walkthrough, shown on the first visit of every occasion |
| `js/install.js`, `sw.js` | installing to a phone, and opening offline |
| `new-year-2027/` | New Year 2027, with its own opening (`js/opening.js`), goals, countdown and fireworks (`js/goals.js`) |
| `christmas-2026/` | Christmas 2026, kept as a memory |
| `tools/preview.js`, `tools/family-preview.html` | the link preview, and its words between occasions |
| `google-sheet/Code.gs` | the script that runs in the Google Sheet |

Libraries in `vendor/`: three.js r160 (MIT) and GSAP 3.15 (GSAP standard licence). Fonts in `fonts/`: Marcellus and Hind (SIL Open Font License).
