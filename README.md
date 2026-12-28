# Pu Letkhoneh Sonlepahte

The Pu Letkhoneh Sonlepah family's own site. The home page changes for each occasion through the year: festivals, anniversaries, birthdays. Past occasions are kept, whole, under **Memories**. The occasion on the home page now is **New Year 2027**. Visitors leave a wish for one person or for everyone, and a lantern with the sender's name joins the others round the cross.

It is a static site with no build step, made for GitHub Pages: **Settings > Pages > Deploy from a branch > main, / (root)**.

## Try it on a computer

Run `python3 -m http.server` in this folder and open `http://localhost:8000`. It talks to the family's real sheet unless `sheetUrl` in `js/config.js` is empty. On localhost with no `sheetUrl`, wishes are kept only in that browser.

## Where wishes are saved

GitHub Pages cannot store anything, so wishes go to a private Google Sheet through a small script, `google-sheet/Code.gs`.

- Every occasion has its own tab. The site sends the occasion's name with every request (`event` in `js/config.js`), and the script makes the tab when the first wish arrives: `new-year-2027` becomes **New Year 2027**. No change to the sheet is needed for a new occasion.
- The name must look like `words-with-dashes-2027`. At most two new tabs are made in a day.
- Don't rename the tabs: the script finds them by name.
- To remove a wish, delete its row. It leaves the site within about a minute. People can delete their own wish from the phone that sent it.
- After changing the script, use **Deploy > Manage deployments > Edit > New version**, so the address stays the same.

## Moving to a new occasion

1. Copy the current `index.html`, `css/` and `js/` into a folder named after the occasion, such as `new-year-2027/`. Point its links to `vendor/`, `fonts/`, `icons/` and the manifest one level up, as `christmas-2026/` does.
2. In the copy, turn off what asks for something new: the form, shared goals, countdown, walkthrough and install button. `christmas-2026/` shows how. Its `event` stays the same, so it keeps reading its own tab.
3. Add a picture and a link for it in the Memories section of `index.html`, and add the folder to `PAST` and `FILES` in `sw.js`.
4. Change the home page for the new occasion: `event` and the words in `js/config.js`, the texts in `index.html`, `js/goals.js`, `js/card.js` and `js/ink.js`, the scene and the opening. Keep the walkthrough: a new `event` shows it once to everyone again, so check that the words in `js/tour.js` fit the new scene.
5. Raise the number in the cache name in `sw.js`.

## Files

| File | Controls |
| --- | --- |
| `index.html` | text and page structure |
| `css/site.css` | colours, type and layout |
| `js/config.js` | the sheet's address, the occasion, its years and the golden lantern's message |
| `js/app.js` | loading, themes and page changes |
| `js/opening.js` | the numbers on the loading screen |
| `js/scene.js` | the cross, hills, sky, named lanterns, dust and fireworks |
| `js/paper.js` | the lit paper of a lantern |
| `js/touch.js` | touch play on the home page, and chimes |
| `js/wishes.js` | the form, lighting a lantern, and reading wishes |
| `js/store.js` | saving, loading and deleting wishes |
| `js/goals.js` | shared goals, New Year countdown, fireworks and golden lantern |
| `js/ink.js` | saving or sharing a finger-written name |
| `js/card.js` | sharing a wish as a picture |
| `js/lanterns.js` | the sky of wish lanterns |
| `js/tour.js` | the walkthrough, shown on the first visit of every occasion |
| `js/install.js`, `sw.js` | installing to a phone, and opening offline |
| `christmas-2026/` | Christmas 2026, kept as a memory |
| `google-sheet/Code.gs` | the script that runs in the Google Sheet |

Libraries in `vendor/`: three.js r160 (MIT) and GSAP 3.15 (GSAP standard licence). Fonts in `fonts/`: Marcellus and Hind (SIL Open Font License).
