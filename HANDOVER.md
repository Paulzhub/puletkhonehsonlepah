# Handover: bring another group site up to this one

This is a prompt for updating Paulz's other group sites. They began from the same Christmas starter kit as this one. It lists everything added here since Christmas 2026, and how to carry it over.

**Matches version 20 of this site** (pull requests 1 to 20, 29 December 2026). It is updated with every change here.

## How to use it

Start a new chat or project for the other site, give it access to **both** repositories (the other site's, and `Paulzhub/puletkhonehsonlepah`), and paste this:

> Update this group site to match our newest one. Read HANDOVER.md on the main branch of github.com/Paulzhub/puletkhonehsonlepah and follow it. This site's repository is: (paste the link). Send me a short plan first, and wait for my go-ahead before you build.

For a site that has been updated this way before, paste the same message. Its README says which version it has, so only what is newer is carried over.

Everything below is for Claude.

---

## The job

Two repositories are involved:

- **The reference**, `Paulzhub/puletkhonehsonlepah`: the finished, working code. Read it and copy from it, and never change it.
- **The target**: the group site you were asked to update.

Bring the target up to the reference by copying the reference's code, not by rebuilding it from the descriptions here. Keep the target's own name, colours, words, Google Sheet, wishes and web address. If you can't read either repository, stop and ask for access.

Get the reference with its full history (not a shallow clone), and read its `README.md` before planning. The README explains how the site works; this file explains how to move it. Where they differ, the code is right.

Check what the target has now:

- **No `shared/` folder:** it is still the Christmas version. Do the whole of "Moving a Christmas site over".
- **A `shared/` folder:** its README has a line "Based on puletkhonehsonlepah version N, commit X". Read the log at the end of this file above version N, run `git diff X origin/main` in the reference, and carry over only that. Update the line.

## Ask Paulz before building

Send one short plan with these questions, and your recommendation for each:

1. **Colours** of the page shown between occasions. Show two directions on the real scene at phone size. The reference uses dusk plum and copper, so a different pair helps people tell the sites apart.
2. **Which occasion comes first.** New Year 2027 ends when 2 January 2027 ends in India. If there is no longer time for it, leave out `new-year-2027/` and start with the page between occasions, plus Christmas as a memory.
3. **What the group calls itself.** The reference says "family" throughout. Another group may need other words.

## Rules that hold on every site

- **Publishing:** every push to `main` goes live. Work on a branch, open a pull request, and wait for Paulz's yes before merging. The nightly preview job is the one exception: it publishes by itself.
- **Look:** professional, realistic and sharp on phones. No cartoon art, emoji or candy colours.
- **Safety:** first names only, no contact details, no private messages, and a clear note that anyone with the link can read the wishes.
- **Never mix sites.** Paulz's sites share one web address, `paulzhub.github.io`, so leftover names make them interfere with each other. Never use another group's name, sheet address, saved-setting names or wishes.
- **Never put wishes in a repository.** They are public and keep their history.
- **Between occasions** the page shows only the group's name above the cross.
- **An occasion ends after 2 days** (the day itself and the day after, India time), then becomes a memory.
- **Each occasion** gets its own tab in the sheet, its own colours, app icon, loading screen and link preview, and shows the walkthrough once on the first visit.
- **No "touch the flame" candle** in any new edition. A Christmas memory that has one keeps it.
- **No Christmas tree** outside Christmas. The cross stays.
- **Lanterns never pass through the cross**, and fireworks stay under 3 flashes a second.
- **Fixes go in `shared/`** so that later occasions have them too.
- **Test** every effect at phone size, dark, light and with reduced motion, and say plainly what was tested only on a simulated phone.

Paulz has already said no to these, so don't suggest them: shortening the opening (it has a Skip button), putting "Everyone" first on the wish form, changing how the close-up is framed, holding back "Happy New Year" until the day, and changing the spacing of the title.

## Moving a Christmas site over

Do these in order. The order protects the wishes people have already left.

### 1. Keep the target's Christmas as a memory

Make `christmas-2026/` from the **target's own** files, never from the reference's folder, which holds another group's name. Move in its `index.html`, `css/`, `js/`, `art/` and share picture. Leave `fonts/`, `vendor/` and `icons/` at the top.

Then make the same small changes the reference made. Commit `54931a1` is the reference as it was at Christmas, so these commands show each one:

```
git diff 54931a1:index.html origin/main:christmas-2026/index.html
git diff 54931a1:js/store.js origin/main:christmas-2026/js/store.js
```

Do the same for `js/config.js`, `js/app.js`, `js/goals.js`, `js/wishes.js` and `css/site.css`. `js/memory.js` is new and replaces `install.js` and `tour.js`. Together they make the page read-only, give it "Back to today", ask the sheet for `christmas-2026`, use the scripts' `defer`, and draw less behind other pages. Add `cover.jpg`, a picture of the target's own tree, for Memories.

If the target's first occasion was not Christmas 2026, use its real name here, in `js/now.js` and in `Code.gs`.

### 2. Copy the site itself

Copy from the reference: `shared/`, `js/`, `css/look.css`, `index.html`, `sw.js`, `manifest.webmanifest`, `tools/`, `tests/`, `.github/workflows/`, `.gitignore`, `.nojekyll`, `google-sheet/Code.gs`, `README.md`, and the font licences in `fonts/`. Copy `new-year-2027/` only if that edition is wanted. Remove the target's old top-level scripts and styles, which now live in its Christmas folder.

Don't copy `HANDOVER.md` or `CLAUDE.md`. Take "Handover to other sites" and the line about `HANDOVER.md` out of the README, and add the line "Based on puletkhonehsonlepah version N, commit X".

If New Year is left out, also take it out of `js/now.js`, `LIST` in `Code.gs` and the checks in `tests/` that name it. Its opening with numbers, countdown and midnight finale can still be copied from the reference for a later occasion. Then run `node tools/preview.js`, which puts the right link preview and app icon in `index.html` and `manifest.webmanifest`.

### 3. Change every name

| In the reference | Change to | Where |
| --- | --- | --- |
| `puletkhonehsonlepah-` | the prefix the target **already uses** in its scripts | saved settings, the cache in `sw.js`, and the tests |
| `/puletkhonehsonlepah/` | the target's repository name | `manifest.webmanifest` (`id`), page addresses, `tools/`, `tests/` |
| `Pu Letkhoneh Sonlepahte` and `Pu Letkhoneh Sonlepah` | the group's name. Both spellings are used | pages, `js/config.js`, `shared/js/tour.js`, `tools/`, `manifest.webmanifest`, `Code.gs` |
| `PU LETKHONEH` / `SONLEPAHTE` | the group's name in capitals, on two lines | `data-t` and the text of `.word` on each loading screen |
| `PLS`, `PLS Family` | the group's initials, and the app's short name | the seal in `shared/js/wishes.js` (and `new-year-2027/js/wishes.js`), `manifest.webmanifest`, each `index.html` |
| the `script.google.com` address | the target's own address | `shared/js/sheet.js`, and `js/config.js` in `new-year-2027/` and `christmas-2026/` |
| "family", "our youngest to our eldest" | the group's own words, if it is not a family | search every page, `js/`, `shared/js/`, `new-year-2027/js/` and `tools/` |
| the titles Pu, Pi, Hepu and so on | add any others the group uses | `shared/js/names.js` |

- **Keep the target's own prefix exactly.** The keys that let people delete their own wishes are saved on their phones under it. A new prefix would lose them.
- **Keep the target's app `id`.** With a new one, phones treat it as a different app.
- `VERSION` in `sw.js` must be higher than the number in the target's present cache name.

Check that nothing is left. This should find nothing:

```
grep -rniE "letkhoneh|sonlepah|\bPLS\b" . --exclude-dir=vendor --exclude-dir=.git --exclude-dir=node_modules
```

The only exception is the "Based on" line in the README. Compare the sheet addresses by eye as well: the reference's must not appear.

### 4. Colours and pictures

- Change `css/look.css` (the page) and `js/look.js` (the scene and shared pictures) together. New Year keeps its colours inside its own `css/site.css` and scripts.
- Draw the app icons with `node tools/icons.js family` and one run for each occasion that uses the new scene. `new-year-2027/` uses the ready-made `evergreen` icons. Give icons a name the target has never used, because phones only look for a new icon when its address changes. The Christmas page can use any set that has all four sizes.
- Make new pictures from the target's own scene: `icons/share-family.jpg` and `share.jpg` (1200 x 630), and `cover.jpg` (860 x 740). The reference's have no names on them, but they show its colours.

### 5. The Google Sheet, before publishing

In `Code.gs`, check `FIRST` (the target's first occasion), `FIRST_TAB` (the tab its wishes are in now, `Wishes` in the kit) and `LIST` (its occasions and their last days). Give Paulz these steps, with the finished script as a file:

1. In the group's sheet, choose **File > Make a copy**, as a backup. Keep it private.
2. Open **Extensions > Apps Script**, replace all the code with the new script, and save.
3. Choose **Deploy > Manage deployments**, press the pencil, set Version to **New version**, and press **Deploy**. Allow access if asked. Not "New deployment", which makes a new address.
4. Straight after, choose `setup` and press **Run**. It names the wishes' tab "Christmas 2026" and makes the tab **Occasions**.

Keep this order. `setup` renames the tab, and the old script, if it is still the one deployed, would then make an empty tab and show phones an empty list.

Then check from outside: the script's address with `?event=test-only-2027` answers `"why":"event"`, and with `?event=christmas-2026` it lists the Christmas wishes. The old script answers both with a list.

The old site keeps working with the new script and its wishes still go to Christmas. It takes new ones only until that occasion's last day in **Occasions**, so publish soon after, or leave the last day empty until you do.

### 6. Test and publish

1. Run `node tests/files.js origin/main`, `node tests/sheet.js` and `node tests/site.js`. The README says how to set them up.
2. Open the pull request with pictures at phone size, and ask Paulz to approve publishing.
3. Ask Paulz to make `main` the default branch if it isn't, under **Settings > General**. Without that, the nightly job does not run.
4. After merging, check on the live site: the Christmas wishes are under Memories, and a test wish can be saved, hearted and deleted. Remove the test wish.
5. Ask Paulz to try it on a real iPhone and a real Android phone.

## What was added since Christmas 2026

### Occasions and memories
- A page of its own between occasions, where messages can still be left (`index.html`, tab "Family 2027").
- One list of occasions, `js/now.js`. It opens the occasion that is on, ends it by itself after 2 days, and drives Memories, the offline copy and the link preview.
- **Memories**: past occasions kept whole and read-only, with their wishes.
- The New Year 2027 edition: gold dust forms 2026 and turns to 2027 on the loading screen, lanterns form from the dust and float to the cross, a countdown, and a midnight finale that writes 2027 in the sky.

### Scene and effects
- A wooden cross on a hilltop, with a paper lantern carrying the name of each person who leaves a wish.
- A lake with reflections, the Milky Way, moving cloud, mist, shooting stars, pines, and grass in the wind. Sunrise rays in the light theme.
- Fireworks that climb, crackle, smoke and light the hills, on a button (occasions only).
- Coming closer and turning the whole scene through 360 degrees, and tilting the phone to look around.
- Shared goals from 3 to 20 wishes, each adding light to the scene (occasions only), and a hidden golden lantern.
- Wishes that arrive while the page is open rise from the lake. It checks every 45 seconds.
- Finger writing in gold dust holds three times more before it fades.
- Slow phones drop the costly effects by themselves.

### Music
- A song on the New Year page that starts as someone enters, or at the first tap where the phone blocks sound. One button at the top turns all sound on and off (`music` in `new-year-2027/js/config.js`; README, "Music").

### Writing and finding wishes
- The walkthrough appears once for each occasion, shows tilt and fireworks, and ends on leaving a wish.
- "Tell (name)" shares a short note with the link after sending.
- **Find mine** ignores titles, suggests close names and offers the wishes for everyone.
- The home page says when wishes are loading or could not load.
- The phone's Back button closes the close-up or the writing, and stays on the site.

### Ease of use for everyone
- Spoken messages for screen readers, the reader's place kept on every page change, and keyboard ways to come closer, look round and open lanterns.
- A Pause button for the scene, larger text and pinch to enlarge, short screens, and clearer borders and text.

### Speed and offline
- Opens from the files on the phone, so a weak signal does not hold it up. A new version shows on the visit after.
- The first visit fell from 1.48 MB to 0.49 MB, measured on a simulated phone.
- The scene is drawn less often while it is paused or behind another page.

### The Google Sheet and safety
- A tab for each occasion, and a tab **Occasions** that says what is accepted, until when, and can pause new wishes.
- Limits on wishes and hearts, and a wider check for phone numbers, emails and links.
- A renamed tab is still found. A deleted one gives an error, so phones keep the copies they have.
- Steps for backups and for moving to another sheet, in the README.

### Link preview and app
- The link preview, app icon and loading colour follow the occasion that is on, through a nightly job (`tools/preview.js`, `.github/workflows/preview.yml`).

### Working on the site
- `shared/` holds the common code. An occasion's folder has only its own words, colours and effects.
- `tools/new-occasion.js` starts an occasion, `tools/icons.js` draws its icons, and `tools/freeze.js` gives it its own copy of the code when it is over.
- Checks run on every pull request.

**Not yet confirmed on a real phone:** tilt and its iPhone permission, sound, the share menu, the Back button, installing and the icon change, battery use, and real screen readers.

## Log

Newest first. Each entry says what changed and what another site must do to have it, beyond copying the changed files.

| Version | Date | Change | Also needed on another site |
| --- | --- | --- | --- |
| 20 | 29 December 2026 | Music on the New Year page ([20](https://github.com/Paulzhub/puletkhonehsonlepah/pull/20)) | The group's own sound file, which it made or may use, or empty for none |
| 19 | 29 December 2026 | App icon and loading colour follow the occasion ([18](https://github.com/Paulzhub/puletkhonehsonlepah/pull/18)) | Own icons for each occasion; `main` as the default branch |
| 18 | 29 December 2026 | New Year's app icon in evergreen ([17](https://github.com/Paulzhub/puletkhonehsonlepah/pull/17)) | Icon names never used there before |
| 17 | 29 December 2026 | `shared/`, one list of occasions, tools and tests ([16](https://github.com/Paulzhub/puletkhonehsonlepah/pull/16)) | Names in `tools/` and `tests/` |
| script only | 29 December 2026 | Renamed and deleted tabs are noticed ([15](https://github.com/Paulzhub/puletkhonehsonlepah/pull/15)) | New script deployed in its sheet |
| 16 | 29 December 2026 | Opens from the phone's own files, less data ([14](https://github.com/Paulzhub/puletkhonehsonlepah/pull/14)) | |
| 15 | 29 December 2026 | Tab **Occasions**, limits, wider contact check ([13](https://github.com/Paulzhub/puletkhonehsonlepah/pull/13)) | New script deployed and `setup` run |
| 14 | 29 December 2026 | Five changes for writing and finding wishes ([12](https://github.com/Paulzhub/puletkhonehsonlepah/pull/12)) | Titles the group uses |
| 13 | 28 December 2026 | Ease of use for everyone ([11](https://github.com/Paulzhub/puletkhonehsonlepah/pull/11)) | |
| 12 and earlier | 28 December 2026 | New Year edition, Memories, the page between occasions, link preview and the new scene ([1](https://github.com/Paulzhub/puletkhonehsonlepah/pull/1) to [10](https://github.com/Paulzhub/puletkhonehsonlepah/pull/10)) | The whole move described above |
