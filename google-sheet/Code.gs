/* Pu Letkhoneh Sonlepahte: saves the family's wishes in this Google Sheet and hands them to the site.
   Every occasion has its own tab. A new occasion's tab appears by itself when its first wish arrives:
   the site's "new-year-2027" is kept in the tab "New Year 2027". Please don't rename the tabs.
   The sheet itself stays private. To remove a wish, delete its row.
   The Key column lets the phone that sent a wish delete it again. The site never shows it.
   Hearts is how many people loved a wish. Heart keys lets each phone give one heart, and take it back. */
const FIRST = 'christmas-2026', FIRST_TAB = 'Wishes';   // Christmas 2026 began in a tab called Wishes, which is renamed the first time this runs
const HEAD = ['When', 'From', 'For', 'Wish', 'ID', 'Key', 'Hearts', 'Heart keys'];
const NEW_TABS_A_DAY = 2;   // the site is open to anyone with the link, so it can never fill the sheet with tabs
const MOST = 1000;          // how many wishes the site shows
const PER_MINUTE = 60;      // more than this in a minute is treated as spam
const HEARTS_PER_MINUTE = 240, MOST_HEARTS = 500;

/* Run this once from the editor. It asks for permission, and gives the Christmas wishes their own named tab. */
function setup() { tab(FIRST, true); }

/* The occasion a request is about, or '' if it is not a name the site could use. The first site sent no name. */
function eventOf(name) {
  const e = name == null || name === '' ? FIRST : String(name);
  return /^[a-z]+(-[a-z]+){0,4}-20\d\d$/.test(e) && e.length <= 40 ? e : '';
}
function titleOf(event) { return event.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' '); }

/* The tab of an occasion. Without `make`, null when there is none yet. */
function tab(event, make) {
  const book = SpreadsheetApp.getActive(), title = titleOf(event);
  let s = book.getSheetByName(title);
  if (!s && event === FIRST) { s = book.getSheetByName(FIRST_TAB); if (s) s.setName(title); }
  if (!s) {
    if (!make) return null;
    if (event !== FIRST) {
      const store = PropertiesService.getScriptProperties(), day = 'tabs-' + Math.floor(Date.now() / 86400000), kept = String(store.getProperty('tabs') || '').split(' '), n = kept[0] === day ? Number(kept[1]) : 0;
      if (n >= NEW_TABS_A_DAY) return null;
      store.setProperty('tabs', day + ' ' + (n + 1));
    }
    s = book.insertSheet(title, 0);
    s.appendRow(HEAD);
    s.setFrozenRows(1);
    s.getRange('A1:H1').setFontWeight('bold');
    s.setColumnWidth(4, 420);
  }
  return s;
}

function doGet(e) {
  const event = eventOf(e && e.parameter && e.parameter.event);
  if (!event) return send({ ok: false, why: 'event' });
  try {
    const cache = CacheService.getScriptCache(), kept = cache.get('list ' + event);
    if (kept) return send(kept);
    const s = tab(event), last = s ? s.getLastRow() : 0, from = Math.max(2, last - MOST + 1);
    const rows = last < 2 ? [] : s.getRange(from, 1, last - from + 1, 7).getValues();
    const wishes = rows.map(function (r, i) {
      return { id: String(r[4] || 'row-' + (from + i)), at: r[0] instanceof Date ? r[0].getTime() : 0, from: String(r[1]), to: String(r[2]), text: String(r[3]), can: !!r[5], hearts: Number(r[6]) || 0 };
    }).filter(function (w) { return w.from && w.text; }).reverse();
    const out = JSON.stringify({ ok: true, event: event, wishes: wishes });
    try { cache.put('list ' + event, out, 20); } catch (e) {}      // too long to keep: read the sheet each time
    return send(out);
  } catch (e) { return send({ ok: false, why: 'error' }); }
}

function doPost(e) {
  let w;
  try { w = JSON.parse(e.postData.contents); } catch (x) { return send({ ok: false, why: 'bad' }); }
  const event = eventOf(w.event);
  if (!event) return send({ ok: false, why: 'event' });
  if (w.action === 'delete') return remove(event, String(w.id || ''), String(w.key || ''));
  if (w.action === 'heart') return heart(event, String(w.id || ''), String(w.key || ''), w.on === true);
  const id = String(w.id || ''), key = /^[0-9a-f]{48}$/.test(w.key) ? w.key : '', from = clean(w.from), to = clean(w.to), text = clean(w.text);
  const wrong = !/^[\w-]{8,64}$/.test(id) || !from || !text || from.length > 30 || to.length > 30 || text.length > 240 || [from, to, text].some(contact);
  if (wrong) return send({ ok: false, why: 'bad' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return send({ ok: false, why: 'busy' });
  try {
    const cache = CacheService.getScriptCache(), s = tab(event, true), last = s ? s.getLastRow() : 0;
    if (!s) return send({ ok: false, why: 'busy' });
    // the same wish sent twice, after a weak signal, is saved once
    if (last > 1) {
      const first = Math.max(2, last - 299), at = s.getRange(first, 5, last - first + 1, 1).getValues().map(function (r) { return String(r[0]); }).indexOf(id);
      if (at >= 0) { const r = s.getRange(first + at, 1, 1, 7).getValues()[0]; return send({ ok: true, event: event, wish: { id: id, at: new Date(r[0]).getTime(), from: String(r[1]), to: String(r[2]), text: String(r[3]), can: !!r[5], hearts: Number(r[6]) || 0 } }); }
    }
    const slot = 'n' + Math.floor(Date.now() / 60000), n = Number(cache.get(slot) || 0);
    if (n >= PER_MINUTE) return send({ ok: false, why: 'busy' });
    cache.put(slot, String(n + 1), 120);

    const now = new Date();
    // the leading ' keeps every cell as plain text, so a wish can never run as a formula
    s.appendRow([now, "'" + from, to ? "'" + to : '', "'" + text, "'" + id, key ? "'" + key : '']);
    SpreadsheetApp.flush();
    cache.remove('list ' + event);
    return send({ ok: true, event: event, wish: { id: id, at: now.getTime(), from: from, to: to, text: text, can: !!key, hearts: 0 } });
  } catch (x) { return send({ ok: false, why: 'error' }); }
  finally { lock.releaseLock(); }
}

/* Deletes one wish, and only for the phone that holds its key */
function remove(event, id, key) {
  if (!id || !/^[0-9a-f]{48}$/.test(key)) return send({ ok: false, why: 'key' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return send({ ok: false, why: 'busy' });
  try {
    const s = tab(event), last = s ? s.getLastRow() : 0;
    const rows = last < 2 ? [] : s.getRange(2, 5, last - 1, 2).getValues();
    const at = rows.findIndex(function (r) { return String(r[0]) === id; });
    if (at >= 0) {
      if (String(rows[at][1]) !== key) return send({ ok: false, why: 'key' });
      s.deleteRow(at + 2);
      SpreadsheetApp.flush();
      CacheService.getScriptCache().remove('list ' + event);
    }
    return send({ ok: true, event: event });                          // already gone counts as deleted
  } catch (x) { return send({ ok: false, why: 'error' }); }
  finally { lock.releaseLock(); }
}

/* Adds or takes back one heart. Each phone uses its own random key for each wish, so asking twice counts once. */
function heart(event, id, key, on) {
  if (!id || !/^[0-9a-f]{12}$/.test(key)) return send({ ok: false, why: 'bad' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return send({ ok: false, why: 'busy' });
  try {
    const cache = CacheService.getScriptCache(), slot = 'h' + Math.floor(Date.now() / 60000), n = Number(cache.get(slot) || 0);
    if (n >= HEARTS_PER_MINUTE) return send({ ok: false, why: 'busy' });
    cache.put(slot, String(n + 1), 120);
    const s = tab(event), last = s ? s.getLastRow() : 0;
    const ids = last < 2 ? [] : s.getRange(2, 5, last - 1, 1).getValues();
    const at = ids.findIndex(function (r) { return String(r[0]) === id; });
    if (at < 0) return send({ ok: false, why: 'gone' });
    const cells = s.getRange(at + 2, 7, 1, 2), had = String(cells.getValues()[0][1]).split(' ').filter(String);
    const keys = had.filter(function (k) { return k !== key; });
    if (on) { if (keys.length >= MOST_HEARTS) return send({ ok: false, why: 'busy' }); keys.push(key); }
    if (keys.length !== had.length) {
      cells.setValues([[keys.length || '', keys.length ? "'" + keys.join(' ') : '']]);
      SpreadsheetApp.flush();
      cache.remove('list ' + event);
    }
    return send({ ok: true, event: event, hearts: keys.length });
  } catch (x) { return send({ ok: false, why: 'error' }); }
  finally { lock.releaseLock(); }
}

function clean(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim(); }
function contact(s) { return /(?:\d[\s().-]*){8,}/.test(s) || /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(s) || /https?:|www\./i.test(s); }
function send(o) { return ContentService.createTextOutput(typeof o === 'string' ? o : JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
