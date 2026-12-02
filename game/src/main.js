// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between four screens:
// title, play, paused and game over.
//
// ?seed=N fixes the word order. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_CORRECT, EVENT_OVER, EVENT_TIMEOUT, EVENT_WRONG, PHASE_GAP, PHASE_OVER, PHASE_PLAY, PHASE_TITLE } from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_PAUSE, ACTION_SKIP, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.startRound(0);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce(`Playing BACKWORDS. Round 1 of 10. The word is ${world.round().from}.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${world.state.score}. Best ${best}.`);
  }

  /** A click on a drawn button: hint, skip, pause, or start / play again. */
  function handleClicks() {
    for (const click of input.takeClicks()) {
      const point = renderer.toLogical(click.x, click.y);
      const found = Object.entries(renderer.buttons).find(([, rect]) => (
        point.x >= rect.x && point.x <= rect.x + rect.width
        && point.y >= rect.y && point.y <= rect.y + rect.height
      ));
      if (!found) continue;
      const [name] = found;
      if (name === 'play' && screen === SCREEN_TITLE) startGame();
      else if (name === 'again' && screen === SCREEN_OVER) startGame();
      else if (name === 'resume' && screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      } else if (name === 'hint' && screen === SCREEN_PLAY) {
        if (world.useHint()) announce(`Hint: the answer starts with ${world.round().to[0]}.`);
      } else if (name === 'skip' && screen === SCREEN_PLAY) {
        world.skipRound();
        announce('Skipped.');
      } else if (name === 'pause' && screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      }
    }
  }

  function handleKeys() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      if (world.useHint()) announce(`Hint: the answer starts with ${world.round().to[0]}.`);
    } else if (actions & ACTION_SKIP && screen === SCREEN_PLAY) {
      world.skipRound();
      announce('Skipped.');
    }
    if (screen === SCREEN_PLAY && actions & ACTION_CONFIRM) {
      const events = world.submitGuess(world.state.typed);
      if (events & EVENT_CORRECT) announce(world.state.feedback ? world.state.feedback.text : 'Correct!');
      else if (events & EVENT_WRONG) announce('Not quite. Try again.');
      if (world.state.phase === PHASE_OVER) endGame();
    }
    if (screen !== SCREEN_PLAY) return;
    for (const key of input.takeKeys()) {
      if (key === '\b') {
        world.state.typed = world.state.typed.slice(0, -1);
      } else if (world.state.typed.length < world.round().to.length) {
        world.state.typed += key;
      }
    }
  }

  function step() {
    const events = world.step(STEP);
    if (events & EVENT_OVER) endGame();
    else if (events & EVENT_TIMEOUT) announce(`Time! The answer was ${world.round().to}.`);
    else if (events & EVENT_WRONG) announce('Not quite. Try again.');
    if (world.state.phase === PHASE_OVER && screen === SCREEN_PLAY) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleKeys();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        if (screen === SCREEN_PLAY) step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  world.reset();
  announce('BACKWORDS. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
