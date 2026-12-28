/* Keeps the link preview (what WhatsApp shows for the site's address) in step with js/now.js.
   Apps that make previews don't run the site's scripts, so the words and picture must be in index.html itself.
   While an occasion is on they are copied from its own index.html, and between occasions from tools/family-preview.html.
   Run by .github/workflows/preview.yml. By hand: node tools/preview.js [a date and time to try] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const now = process.argv[2] ? Date.parse(process.argv[2]) : Date.now();
if (Number.isNaN(now)) throw new Error('That is not a date');

/* Ask js/now.js itself, as the home page does, so the dates are kept in one place */
let on = '';
class Clock extends Date { static now() { return now; } }
vm.runInNewContext(read('js/now.js'), {
  Date: Clock, window: {}, setInterval() {}, location: { hash: '', replace(to) { on = to; } },
  document: { documentElement: { dataset: {}, classList: { toggle() {} } }, addEventListener() {} },
});

const source = read(on ? on + 'index.html' : 'tools/family-preview.html'), page = read('index.html');
let next = page;
for (const name of ['name="description"', 'property="og:title"', 'property="og:description"', 'property="og:image"']) {
  const tag = new RegExp(`<meta ${name} content="[^"]*">`), found = source.match(tag);
  if (!found || !tag.test(next)) throw new Error(`No ${name} to use for ${on || 'the family page'}`);
  next = next.replace(tag, () => found[0]);
}
if (next !== page) fs.writeFileSync(path.join(ROOT, 'index.html'), next);
console.log(`${on || 'family page'}: ${next === page ? 'already right' : 'changed'}`);
