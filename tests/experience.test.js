const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");

function element(initialClasses = []) {
  const classes = new Set(initialClasses);
  return {
    classList: {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      contains: (name) => classes.has(name),
    },
    addEventListener(_type, callback) { this.click = callback; },
    setAttribute(name, value) { this[name] = value; },
    appendChild(child) { this.child = child; },
  };
}

function setup() {
  const elements = Object.fromEntries([
    "#preparation", "#reveal", "#start-button", "#countdown", "#curtain-transition",
    "#first-options", "#second-options", "#play-first", "#play-second",
  ].map((key) => [key, element(key === "#reveal" ? ["is-hidden"] : [])]));
  const timeouts = [];
  let interval;
  const window = {
    setInterval(callback) { interval = callback; return 1; },
    clearInterval() {},
    setTimeout(callback, delay) { timeouts.push({ callback, delay }); },
    scrollTo() {},
  };
  const document = { querySelector: (key) => elements[key], createElement: () => element(), head: element() };
  const players = {};
  const YT = { Player: function (id, config) {
    this.config = config;
    this.playVideo = () => { this.plays = (this.plays || 0) + 1; };
    this.pauseVideo = () => { this.paused = true; };
    this.cueVideoById = (video) => { this.cued = video; };
    players[id] = this;
  } };
  vm.runInNewContext(fs.readFileSync(path.join(root, "script.js"), "utf8"), { window, document, YT });
  return { elements, window, document, players, timeouts, tick: () => interval() };
}

test("countdown and curtains reveal the gift without YouTube", () => {
  const { elements, timeouts, tick } = setup();
  elements["#start-button"].click();
  assert.equal(elements["#start-button"].disabled, true);
  assert.match(elements["#countdown"].textContent, /10/);
  for (let seconds = 9; seconds > 0; seconds--) {
    tick();
    assert.equal(elements["#countdown"].textContent, `A preparar a surpresa… ${seconds}`);
  }
  tick();
  assert.equal(elements["#curtain-transition"].classList.contains("is-closing"), true);
  assert.equal(elements["#reveal"].classList.contains("is-hidden"), true);
  assert.equal(timeouts[0].delay, 1100);
  timeouts.shift().callback();
  assert.equal(elements["#preparation"].classList.contains("is-hidden"), true);
  assert.equal(elements["#reveal"].classList.contains("is-hidden"), false);
  assert.equal(elements["#reveal"]["aria-hidden"], "false");
  assert.equal(elements["#curtain-transition"].classList.contains("is-opening"), true);
  timeouts.shift().callback();
  assert.equal(elements["#curtain-transition"].classList.contains("is-closing"), false);
});

test("second player is cued at 2:25 and starts only on reveal", () => {
  const { elements, window, players, timeouts, tick } = setup();
  window.onYouTubeIframeAPIReady();
  players["first-player"].config.events.onReady();
  players["second-player"].config.events.onReady();
  assert.equal(players["second-player"].cued.startSeconds, 145);
  assert.equal(players["second-player"].plays, undefined);
  elements["#start-button"].click();
  for (let i = 0; i < 10; i++) tick();
  timeouts.shift().callback();
  assert.equal(players["first-player"].paused, true);
  assert.equal(players["second-player"].plays, 1);
});

test("API failures expose fallback and opening curtains disappear", () => {
  const { document, elements } = setup();
  document.head.child.onerror();
  assert.equal(elements["#first-options"].open, true);
  assert.equal(elements["#second-options"].open, true);
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  assert.match(css, /\.opening-curtain\s*\{[^}]*animation:\s*hide-opening-curtain/s);
  assert.match(css, /\.curtain-transition\s*\{[^}]*visibility:\s*hidden/s);
});