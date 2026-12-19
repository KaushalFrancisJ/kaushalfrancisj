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
    focus() { this.focused = true; }
  };
}
function setup(storageFails = false) {
  const ids = Object.fromEntries(['theme','theme-label','project-title','project-description','project-stack','project-panel'].map(id => [id, element(id)]));
  const tabs = ['rag','habit','agent'].map(name => element('tab-' + name, name));
  const root = { dataset: { theme: 'dark' } };
  const saved = {};
  const localStorage = {
    getItem(key) { if (storageFails) throw Error('Unavailable'); return saved[key]; },
    setItem(key, value) { if (storageFails) throw Error('Unavailable'); saved[key] = value; }
  };
  const document = { documentElement: root, getElementById: id => ids[id], querySelectorAll: () => tabs };
  vm.runInNewContext(script, { document, localStorage });
  return { ids, tabs, root, saved };
}
const { ids, tabs, root, saved } = setup();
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
assert.equal(tabs[0].attributes['aria-selected'], 'true');
const restricted = setup(true);
restricted.ids.theme.listeners.click();
assert.equal(restricted.root.dataset.theme, 'light');
assert.match(html, /@media\(max-width:560px\)/);
assert.match(html, /name="viewport"/);
console.log('Profile tests passed: theme, storage fallback, project tabs, keyboard navigation, responsive markup.');
