// test_bundle.js
const fs = require('fs');
const path = require('path');

// Mock DOM
global.window = global;
global.document = {
  elements: {},
  getElementById(id) {
    if (!this.elements[id]) {
      this.elements[id] = {
        id,
        classList: {
          classes: new Set(),
          add(c) { this.classes.add(c); },
          remove(c) { this.classes.delete(c); },
          contains(c) { return this.classes.has(c); },
          toggle(c) {
            if (this.classes.has(c)) this.classes.delete(c);
            else this.classes.add(c);
          }
        },
        style: {},
        setAttribute(name, val) { this[name] = val; },
        getAttribute(name) { return this[name]; },
        addEventListener(event, cb) {
          if (!this.listeners) this.listeners = {};
          if (!this.listeners[event]) this.listeners[event] = [];
          this.listeners[event].push(cb);
        },
        querySelector(sel) {
          return {
            className: '',
            textContent: '',
            style: {}
          };
        },
        querySelectorAll(sel) { return []; },
        getBoundingClientRect() { return { left: 0, top: 0, width: 480, height: 112 }; }
      };
    }
    return this.elements[id];
  },
  querySelectorAll(sel) {
    return [];
  },
  body: {
    classList: {
      classes: new Set(),
      add(c) { this.classes.add(c); },
      remove(c) { this.classes.delete(c); }
    }
  }
};

global.window.matchMedia = () => ({
  addEventListener() {}
});

global.setInterval = (cb, delay) => {
  console.log(`setInterval registered with delay ${delay}`);
};

global.fetch = () => {
  console.log('mock fetch called');
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve([])
  });
};

console.log('Mock DOM set up. Loading bundle...');
try {
  // Find the compiled JS file
  const assetsDir = path.join(__dirname, 'dist', 'assets');
  const files = fs.readdirSync(assetsDir);
  const jsFile = files.find(f => f.endsWith('.js'));
  if (!jsFile) {
    throw new Error('No JS bundle file found in dist/assets');
  }
  console.log(`Running bundle: ${jsFile}`);
  const bundlePath = path.join(assetsDir, jsFile);
  const code = fs.readFileSync(bundlePath, 'utf8');
  eval(code);
  console.log('Bundle executed successfully without throwing any errors.');
} catch (e) {
  console.error('Error during bundle execution:', e);
}
