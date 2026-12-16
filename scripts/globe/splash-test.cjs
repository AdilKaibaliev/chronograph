'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Exercise the shipped splash, including the unavailable-WebGL fallback. A
// repeated language notification must not feed text mutations back to the
// atlas translator and prevent the first animation frame from running.
module.exports = function verifySplash(script) {
  let writes = 0, inserted = false, removed = false;
  const observers = [], listeners = new Map();
  function element() {
    const attributes = new Map(); let text = '', html = '', lang = '';
    return {
      dataset: {}, style: { removeProperty() {} }, hidden: false, disabled: false,
      get textContent() { return text; }, set textContent(value) { text = value; writes++; },
      get innerHTML() { return html; }, set innerHTML(value) { html = value; writes++; },
      get lang() { return lang; }, set lang(value) { lang = value; writes++; },
      getAttribute: key => attributes.get(key) ?? null,
      setAttribute(key, value) { attributes.set(key, value); writes++; },
      removeAttribute(key) { attributes.delete(key); writes++; },
      addEventListener(type, callback) { listeners.set(this + ':' + type, callback); },
      getContext: () => null, contains: () => false, focus() {},
      remove() { removed = true; }
    };
  }
  const root = element(), body = element(), documentElement = element(); documentElement.lang = 'en';
  const names = ['canvas', '.cs-loading-status', '.cs-retry', '.cs-rotation', '.cs-progress', '.cs-progress-fill', '.cs-rotation-text', '.cs-play', '.cs-reset'];
  const nodes = new Map(names.map(name => [name, element()]));
  const copies = ['brand', 'subtitle', 'edition', 'eyebrow', 'heading', 'description', 'retry', 'reset', 'drag', 'surface'].map(copy => Object.assign(element(), { dataset: { copy } }));
  const moves = ['west', 'east', 'north', 'south'].map(move => Object.assign(element(), { dataset: { move } }));
  Object.defineProperty(root, 'innerHTML', { configurable: true, get: () => '', set() {
    assert.equal(root.dataset.localeOwned, 'true', 'Exclude the splash from the page translator before inserting content');
    inserted = true; writes++;
  } });
  root.querySelector = selector => nodes.get(selector);
  root.querySelectorAll = selector => selector === '[data-copy]' ? copies : selector === '[data-move]' ? moves : selector === '.cs-globe-tools button' ? [...moves, nodes.get('.cs-reset')] : [];
  const document = {
    body, documentElement, readyState: 'complete', activeElement: null, hidden: false,
    getElementById: id => id === 'atlasBootScreen' ? root : null,
    querySelector: () => null, addEventListener() {}, removeEventListener() {}
  };
  const context = {
    document, location: { search: '' }, localStorage: { getItem: () => null }, URLSearchParams,
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    MutationObserver: class {
      constructor(callback) { this.callback = callback; observers.push(this); }
      observe(target, options) { this.target = target; this.options = options; }
      disconnect() { this.disconnected = true; }
    },
    ResizeObserver: class { observe() {} disconnect() {} }
  };
  context.window = context;
  vm.runInNewContext(script, context);
  assert(inserted, 'Splash mounted');
  assert.equal(root.dataset.localeOwned, 'true');
  assert.equal(root.dataset.earthReady, 'false', 'Readable splash remains available without WebGL');
  const languageObserver = observers.find(observer => observer.target === documentElement);
  assert(languageObserver, 'Splash responds to resolved language changes');
  assert.equal(languageObserver.options.attributeFilter.join(','), 'lang');
  const heading = copies.find(node => node.dataset.copy === 'heading');
  const expected = { en: 'One planet.', ru: 'Одна планета.', ky: 'Бир планета.' };
  for (const language of ['en', 'ru', 'ky']) {
    documentElement.lang = language;
    languageObserver.callback([{ type: 'attributes', target: documentElement, attributeName: 'lang' }]);
    assert.equal(root.lang, language);
    assert(heading.innerHTML.includes(expected[language]), 'Localized splash heading: ' + language);
    const before = writes;
    for (let repetition = 0; repetition < 100; repetition++) languageObserver.callback([{ type: 'attributes', target: documentElement, attributeName: 'lang' }]);
    assert.equal(writes, before, 'Unchanged language must cause zero DOM writes: ' + language);
  }
  body.dataset.atlasReady = 'true';
  observers.find(observer => observer.target === body && observer.options.attributeFilter?.includes('data-atlas-ready')).callback([]);
  assert(removed, 'Completed atlas removes the splash');
  assert(observers.every(observer => observer.disconnected), 'Splash observers must disconnect after readiness');
  const afterReady = writes; languageObserver.callback([]); assert.equal(writes, afterReady, 'Destroyed splash ignores pending language notifications');
  return { locales: 3, repeatedLanguageNotifications: 300, webglFallback: true, observersReleased: true };
};
if (require.main === module) console.log(JSON.stringify({ pass: true, ...module.exports(fs.readFileSync(path.join(__dirname, 'splash.js'), 'utf8')) }));
