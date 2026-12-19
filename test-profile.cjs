const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function element(id, project) {
  return {
    id, dataset: project ? { project } : {}, attributes: {}, listeners: {}, textContent: '',
    setAttribute(key, value) { this.attributes[key] = value; },
    addEventListener(key, handler) { this.listeners[key] = handler; },
    focus() { this.focused = true; },
    classList: { add() {}, remove() {} }
  };
}
function setup(storageFails = false) {
  const ids = Object.fromEntries(['theme','theme-label','project-title','project-description','project-stack','project-panel','project-repo','project-live','copy-email','copy-status'].map(id => [id, element(id)]));
  const tabs = ['rag','habit','agent','jobs'].map(name => element('tab-' + name, name));
  const root = { dataset: { theme: 'dark' } };
  const saved = {};
  const localStorage = {
    getItem(key) { if (storageFails) throw Error('Unavailable'); return saved[key]; },
    setItem(key, value) { if (storageFails) throw Error('Unavailable'); saved[key] = value; }
  };
  const document = { documentElement: root, getElementById: id => ids[id], querySelectorAll: () => tabs };
  const clipboard = { async writeText(value) { clipboard.value = value; } };
  vm.runInNewContext(script, { document, localStorage, navigator: { clipboard }, requestAnimationFrame: fn => fn() });
  return { ids, tabs, root, saved, clipboard };
}
const { ids, tabs, root, saved, clipboard } = setup();
assert.equal(root.dataset.theme, 'dark');
ids.theme.listeners.click();
assert.equal(root.dataset.theme, 'light');
assert.equal(ids.theme.attributes['aria-pressed'], 'true');
assert.equal(saved['profile-theme'], 'light');
ids.theme.listeners.click();
assert.equal(root.dataset.theme, 'dark');
tabs[1].listeners.click();
assert.equal(ids['project-title'].textContent, 'Production Habit Formation API');
assert.equal(ids['project-panel'].attributes['aria-labelledby'], 'tab-habit');
assert.equal(tabs[0].tabIndex, -1);
let prevented = false;
tabs[1].listeners.keydown({ key: 'ArrowRight', preventDefault() { prevented = true; } });
assert.equal(prevented, true);
assert.equal(tabs[2].focused, true);
assert.equal(ids['project-title'].textContent, 'NVIDIA NIM Desktop Coding Agent');
tabs[2].listeners.keydown({ key: 'ArrowRight', preventDefault() {} });
assert.equal(ids['project-title'].textContent, 'Complete Job Applier Suite');
assert.equal(ids['project-live'].hidden, true);
assert.match(ids['project-repo'].href, /Complete-job-applier-suite/);
tabs[3].listeners.keydown({ key: 'ArrowRight', preventDefault() {} });
assert.equal(tabs[0].attributes['aria-selected'], 'true');
assert.equal(ids['project-live'].hidden, false);
const restricted = setup(true);
restricted.ids.theme.listeners.click();
assert.equal(restricted.root.dataset.theme, 'light');
assert.match(html, /@media\(max-width:560px\)/);
assert.match(html, /name="viewport"/);
assert.ok(fs.existsSync(__dirname + '/resume.pdf'));
assert.match(html, /href="resume.pdf" download/);
ids['copy-email'].listeners.click().then(() => {
  assert.equal(clipboard.value, 'jkfrancis2003@gmail.com');
  assert.equal(ids['copy-status'].textContent, 'Email copied to clipboard.');
  console.log('Profile tests passed: theme, project links, tabs, keyboard navigation, email copy and résumé download.');
}).catch(error => { console.error(error); process.exitCode = 1; });
