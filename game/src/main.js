// Boot and the one loop: the world advances in fixed steps, Mira walks to
// the place you clicked and uses it when she arrives, and the painter draws
// what is there. Three screens: title, play, end.
//
// ?shot=start|talk|play|end stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
// ?selftest=1 plays the whole game through the real handlers and writes the
// verdict into the document title.

import { createWorld } from './world.js';
import { drawScene } from './paint.js';
import { createInput } from './input.js';
import { createSfx } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = createWorld();
const sfx = createSfx();

let screen = 'title';
let hover = null;
let focusId = null;
let pending = null; // hotspot id Mira is walking to
let playTime = 0;

function announce(message) {
  status.textContent = message;
}

function currentLine() {
  const d = world.state.dialogue;
  return d ? d.lines[d.index] : null;
}

function startGame() {
  world.reset();
  screen = 'play';
  pending = null;
  playTime = 0;
  announce('Playing. Click a glowing place, or press Tab to choose one.');
}

function endGame() {
  screen = 'end';
  announce('The light is back. Press R to play again.');
}

function firePending() {
  if (!pending) return;
  const result = world.activateHotspot(pending);
  pending = null;
  if (result.sound) sfx.play(result.sound);
  const line = currentLine();
  if (line) announce(`${line.who}: ${line.text}`);
  if (world.state.ended) endGame();
}

function requestHotspot(id) {
  if (screen !== 'play' || !id) return;
  if (world.state.dialogue) return;
  pending = id;
  const hotspot = world.hotspots.find((h) => h.id === id);
  world.state.mira.targetX = hotspot.walkX;
  sfx.play('blip');
}

const input = createInput(canvas, world, {
  onHover(id) {
    hover = id;
  },
  onFocus(id) {
    focusId = id;
  },
  onClick(found) {
    if (screen === 'title') {
      startGame();
      return;
    }
    if (screen === 'end') return;
    if (world.state.dialogue) {
      world.advanceDialogue();
      return;
    }
    if (!found) return;
    if (found.kind === 'pack') {
      world.selectItem(found.id);
      sfx.play('blip');
      return;
    }
    requestHotspot(found.id);
  },
  onConfirm(focusedId) {
    if (screen === 'title') {
      startGame();
      return;
    }
    if (screen === 'end') return;
    if (world.state.dialogue) {
      world.advanceDialogue();
      return;
    }
    if (focusedId) requestHotspot(focusedId);
  },
  onEscape() {
    if (world.state.dialogue) world.advanceDialogue();
    input.clearFocus();
  },
  onSelectPack(item) {
    world.selectItem(item);
    sfx.play('blip');
  },
  onRestart() {
    if (screen === 'end' || world.state.ended) startGame();
  },
  onMute() {
    sfx.toggleMute();
  },
});

function runShot(name) {
  const staged = stageShot(name, world);
  screen = staged.screen;
  hover = staged.hover;
  focusId = null;
  world.state.elapsed = 150;
  let painted = 0;
  function paint() {
    drawScene(ctx, world, { time: 8, screen, hover, focusId });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runSelftest() {
  const results = [];
  function check(name, ok) {
    results.push(`${name}:${ok ? 'ok' : 'FAIL'}`);
  }
  try {
    startGame();
    world.activateHotspot('wren');
    check('talk-opens-dialogue', !!world.state.dialogue);
    while (world.state.dialogue) world.advanceDialogue();
    check('wren-talked', world.state.talked);
    world.activateHotspot('door');
    check('door-locked-without-key', !world.state.doorOpen);
    world.activateHotspot('tidepool');
    check('key-found', world.state.hasKey && world.state.inventory.includes('key'));
    world.activateHotspot('crate');
    check('oil-found', world.state.hasOil);
    world.activateHotspot('sill');
    check('matches-found', world.state.hasMatches);
    world.selectItem('key');
    world.activateHotspot('door');
    check('door-opens-with-key', world.state.doorOpen);
    world.selectItem('oil');
    world.activateHotspot('lamp');
    check('lamp-oiled', world.state.oilPoured && !world.state.inventory.includes('oil'));
    world.selectItem('matches');
    world.activateHotspot('lamp');
    check('lamp-lit', world.state.lit && world.state.ended);
    check('pack-holds-two-at-end', world.state.inventory.length === 2);
  } catch (err) {
    results.push(`threw:${err.message}`);
  }
  const failed = results.some((r) => r.includes('FAIL') || r.startsWith('threw'));
  document.title = failed ? `SELFTEST FAIL ${results.join(' ')}` : `SELFTEST PASS ${results.join(' ')}`;
  window.__shotReady = true;
}

function runGame() {
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (screen === 'play') {
      playTime += dt;
      world.update(dt);
      if (pending && !world.state.mira.walking) firePending();
    }
    drawScene(ctx, world, { time: playTime, screen, hover, focusId });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });
  announce('Mira and the Clockwork Lighthouse. Press Enter or click to begin.');
  requestAnimationFrame(frame);
}

if (selftest) runSelftest();
else if (shot) runShot(shot);
else runGame();
