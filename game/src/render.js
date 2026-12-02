// Everything the player sees, painted on one canvas in a fixed 1280 by 800 logical
// space, scaled to the window. Four screens: title (with the how-to-play panel), play,
// paused and game over. Buttons are drawn here and their logical rectangles are kept on
// the renderer, so the loop can match clicks to them.
import { COLORS, ROUND_SECONDS } from './config.js';
import { rankFor } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 800;

/** A rounded rectangle path, so panels and buttons share one shape. */
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/** Wrap `text` to lines no wider than `maxWidth` in the current font. */
function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The renderer for one canvas: resize, draw, and the buttons the loop can click. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const buttons = {};
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  /** Fit the logical space into the window, keeping the game's proportions. */
  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    scale = Math.min(width / LOGICAL_WIDTH, height / LOGICAL_HEIGHT);
    offsetX = (width - LOGICAL_WIDTH * scale) / 2;
    offsetY = (height - LOGICAL_HEIGHT * scale) / 2;
  }

  window.addEventListener('resize', resize);
  resize();

  /** A click position in canvas pixels, turned into logical coordinates. */
  function toLogical(x, y) {
    return { x: (x - offsetX) / scale, y: (y - offsetY) / scale };
  }

  /** Clear the frame and set the transform to the logical space. */
  function beginFrame() {
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offsetX, ratio * offsetY);
    // A faint dotted field behind everything, so the dark background has texture.
    ctx.fillStyle = 'rgba(245, 238, 218, 0.05)';
    for (let x = 40; x < LOGICAL_WIDTH; x += 80) {
      for (let y = 40; y < LOGICAL_HEIGHT; y += 80) {
        ctx.fillRect(x, y, 3, 3);
      }
    }
  }

  /** A labelled button; its rectangle is stored under `name` for click matching. */
  function button(name, x, y, width, height, label, sublabel, enabled) {
    buttons[name] = { x, y, width, height };
    roundRect(ctx, x, y, width, height, 12);
    ctx.fillStyle = enabled ? COLORS.amber : '#3a3550';
    ctx.fill();
    ctx.fillStyle = enabled ? COLORS.ink : '#8a84a0';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + width / 2, y + height / 2 - (sublabel ? 10 : 0));
    if (sublabel) {
      ctx.font = '500 14px system-ui, sans-serif';
      ctx.fillStyle = enabled ? '#5c4a22' : '#8a84a0';
      ctx.fillText(sublabel, x + width / 2, y + height / 2 + 16);
    }
  }

  /** The top bar every play screen carries: round, score, lives and streak. */
  function drawHud(state) {
    ctx.fillStyle = COLORS.softWhite;
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`ROUND ${state.roundIndex + 1} / ${state.rounds.length}`, 48, 44);
    ctx.textAlign = 'center';
    ctx.fillText(`SCORE  ${state.score}`, LOGICAL_WIDTH / 2, 44);
    ctx.textAlign = 'right';
    const hearts = '♥'.repeat(state.lives) + '♡'.repeat(Math.max(0, 3 - state.lives));
    ctx.fillStyle = '#e05d4d';
    ctx.fillText(hearts, LOGICAL_WIDTH - 48, 44);
    ctx.fillStyle = COLORS.amber;
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(state.streak > 1 ? `STREAK ×${state.streak}` : '', LOGICAL_WIDTH - 48, 76);

    // The round clock: a bar that drains from amber to red as time runs out.
    const barWidth = LOGICAL_WIDTH - 96;
    const fraction = state.timeLeft / ROUND_SECONDS;
    roundRect(ctx, 48, 88, barWidth, 14, 7);
    ctx.fillStyle = '#2c2844';
    ctx.fill();
    roundRect(ctx, 48, 88, Math.max(14, barWidth * fraction), 14, 7);
    ctx.fillStyle = fraction > 0.5 ? COLORS.amber : fraction > 0.25 ? '#e07b39' : COLORS.red;
    ctx.fill();
    ctx.fillStyle = COLORS.softWhite;
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.ceil(state.timeLeft)}s`, LOGICAL_WIDTH - 48, 124);
  }

  /** The word card: the word in huge letters, and what the player must do with it. */
  function drawWordCard(state) {
    const current = state.rounds[Math.min(state.roundIndex, state.rounds.length - 1)];
    const cardX = 190;
    const cardY = 150;
    const cardW = LOGICAL_WIDTH - 380;
    const cardH = 250;
    roundRect(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.fillStyle = COLORS.card;
    ctx.fill();
    ctx.strokeStyle = COLORS.cardEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (current.bonus) {
      ctx.fillStyle = COLORS.amberDark;
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ MIRROR BONUS — DOUBLE POINTS ★', LOGICAL_WIDTH / 2, cardY + 36);
    }
    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 96px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const spacing = current.from.length > 6 ? 76 : 92;
    const total = (current.from.length - 1) * spacing;
    for (let i = 0; i < current.from.length; i += 1) {
      ctx.fillText(current.from[i], LOGICAL_WIDTH / 2 - total / 2 + i * spacing, cardY + 132);
    }
    ctx.fillStyle = COLORS.mutedInk;
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(
      current.bonus ? 'reads the same backwards — type it as it is' : 'reads backwards as a new word — type that word',
      LOGICAL_WIDTH / 2,
      cardY + 208,
    );
    if (state.hintUsed) {
      ctx.fillStyle = COLORS.amberDark;
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText(`Hint: the answer starts with “${current.to[0]}”`, LOGICAL_WIDTH / 2, cardY + cardH + 28);
    }
  }

  /** The answer line: one slot per letter of the answer, filled as the player types. */
  function drawAnswerLine(state) {
    const current = state.rounds[Math.min(state.roundIndex, state.rounds.length - 1)];
    const length = current.to.length;
    const slot = 54;
    const gap = 10;
    const total = length * slot + (length - 1) * gap;
    const startX = (LOGICAL_WIDTH - total) / 2;
    const y = 470;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < length; i += 1) {
      const x = startX + i * (slot + gap);
      roundRect(ctx, x, y, slot, 64, 10);
      ctx.fillStyle = i < state.typed.length ? COLORS.card : 'rgba(245, 238, 218, 0.08)';
      ctx.fill();
      ctx.strokeStyle = i < state.typed.length ? COLORS.amber : '#3a3550';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (i < state.typed.length) {
        ctx.fillStyle = COLORS.ink;
        ctx.font = '700 40px Georgia, serif';
        ctx.fillText(state.typed[i], x + slot / 2, y + 34);
      }
    }
    ctx.fillStyle = COLORS.softWhite;
    ctx.font = '500 18px system-ui, sans-serif';
    ctx.fillText('Type the answer, then press Enter', LOGICAL_WIDTH / 2, y + 96);
  }

  /** The feedback banner under the answer line, coloured by how the last guess went. */
  function drawFeedback(state) {
    if (!state.feedback || state.feedbackT <= 0) return;
    const colors = { correct: COLORS.green, wrong: COLORS.red, timeout: COLORS.red, info: COLORS.amberDark };
    ctx.font = '600 22px system-ui, sans-serif';
    const lines = wrapLines(ctx, state.feedback.text, 860);
    const height = 44 + (lines.length - 1) * 28;
    const y = 590;
    roundRect(ctx, 190, y, LOGICAL_WIDTH - 380, height, 12);
    ctx.fillStyle = colors[state.feedback.kind] || COLORS.amberDark;
    ctx.fill();
    ctx.fillStyle = '#fff8e8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, index) => {
      ctx.fillText(line, LOGICAL_WIDTH / 2, y + height / 2 + index * 28 - ((lines.length - 1) * 14));
    });
  }

  /** The title screen: the name, the twist, and the how-to-play panel. */
  function drawTitle(state, best) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.amber;
    ctx.font = '700 110px Georgia, serif';
    ctx.fillText('BACKWORDS', LOGICAL_WIDTH / 2, 150);
    ctx.fillStyle = COLORS.softWhite;
    ctx.font = '600 30px Georgia, serif';
    ctx.fillText('The word that reads both ways', LOGICAL_WIDTH / 2, 208);
    ctx.fillStyle = COLORS.amber;
    ctx.font = '700 26px Georgia, serif';
    ctx.fillText('STOP  →  POTS      LIVE  →  EVIL      DESSERTS  →  STRESSED', LOGICAL_WIDTH / 2, 258);

    const panelX = 240;
    const panelY = 300;
    const panelW = LOGICAL_WIDTH - 480;
    const panelH = 300;
    roundRect(ctx, panelX, panelY, panelW, panelH, 20);
    ctx.fillStyle = COLORS.panel;
    ctx.fill();
    ctx.strokeStyle = '#3a3550';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.softWhite;
    ctx.font = '700 24px system-ui, sans-serif';
    ctx.fillText('HOW TO PLAY', panelX + 36, panelY + 42);
    ctx.font = '500 21px system-ui, sans-serif';
    const rules = [
      '1.  A word appears. Type the word it becomes when read backwards.',
      '2.  10 rounds, 20 seconds each, 3 lives. A fast answer scores more.',
      '3.  Streaks pay: every round in a row adds +10, up to +50.',
      '4.  Mirror bonus: a word that reads the same both ways pays double.',
      '5.  H costs 25 pts (reveals the first letter). S skips a round for 50.',
    ];
    rules.forEach((rule, index) => {
      ctx.fillText(rule, panelX + 36, panelY + 84 + index * 38);
    });
    ctx.fillStyle = COLORS.mutedInk;
    ctx.font = '500 18px system-ui, sans-serif';
    ctx.fillText('Controls: type letters · Enter to answer · H hint · S skip · P pause · mouse works too', panelX + 36, panelY + panelH - 24);

    ctx.fillStyle = COLORS.amber;
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press Space or click to play', LOGICAL_WIDTH / 2, 660);
    if (best > 0) {
      ctx.fillStyle = COLORS.softWhite;
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.fillText(`Best score: ${best}`, LOGICAL_WIDTH / 2, 700);
    }
    buttons.play = { x: 440, y: 620, width: 400, height: 60 };
  }

  /** The paused overlay, drawn over a dimmed play screen. */
  function drawPaused() {
    ctx.fillStyle = 'rgba(20, 18, 31, 0.72)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.fillStyle = COLORS.softWhite;
    ctx.font = '700 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', LOGICAL_WIDTH / 2, 360);
    ctx.font = '500 24px system-ui, sans-serif';
    ctx.fillText('Press P or click to keep playing', LOGICAL_WIDTH / 2, 420);
    buttons.resume = { x: 440, y: 460, width: 400, height: 60 };
  }

  /** The end screen: the final score, the run's numbers, and its rank title. */
  function drawOver(state, best) {
    const title = state.lives <= 0 ? 'Out of lives!' : 'Run complete!';
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.amber;
    ctx.font = '700 72px Georgia, serif';
    ctx.fillText(title, LOGICAL_WIDTH / 2, 150);
    ctx.fillStyle = COLORS.softWhite;
    ctx.font = '600 28px system-ui, sans-serif';
    ctx.fillText(`You are a ${rankFor(state.score)}`, LOGICAL_WIDTH / 2, 205);

    const panelX = 340;
    const panelY = 250;
    const panelW = LOGICAL_WIDTH - 680;
    const panelH = 260;
    roundRect(ctx, panelX, panelY, panelW, panelH, 20);
    ctx.fillStyle = COLORS.card;
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = '700 30px system-ui, sans-serif';
    ctx.fillText('FINAL SCORE', LOGICAL_WIDTH / 2, panelY + 48);
    ctx.font = '700 84px Georgia, serif';
    ctx.fillText(String(state.score), LOGICAL_WIDTH / 2, panelY + 132);
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillStyle = COLORS.mutedInk;
    ctx.fillText(
      `Correct ${state.correct} / ${state.rounds.length}   ·   Accuracy ${state.correct === 0 && state.guesses === 0 ? 0 : Math.round((state.correct / Math.max(1, state.guesses)) * 100)}%   ·   Best streak ×${state.bestStreak}`,
      LOGICAL_WIDTH / 2,
      panelY + 196,
    );
    if (state.score >= best && state.score > 0) {
      ctx.fillStyle = COLORS.amberDark;
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.fillText('★ New best score! ★', LOGICAL_WIDTH / 2, panelY + 232);
    }

    ctx.fillStyle = COLORS.amber;
    ctx.font = '700 26px system-ui, sans-serif';
    ctx.fillText('Press Space or click to play again', LOGICAL_WIDTH / 2, 580);
    buttons.again = { x: 440, y: 620, width: 400, height: 60 };
  }

  /** Paint one frame: the screen the run is on, over the right world state. */
  function draw(state, screen, best) {
    beginFrame();
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawOver(state, best);
      return;
    }
    drawHud(state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawWordCard(state);
      drawAnswerLine(state);
      drawFeedback(state);
      button('hint', 380, 668, 200, 56, 'Hint (H)', '−25 pts · first letter', !state.hintUsed && screen === SCREEN_PLAY);
      button('skip', 620, 668, 200, 56, 'Skip (S)', '−50 pts · next word', screen === SCREEN_PLAY);
      button('pause', 860, 668, 120, 56, 'Pause (P)', '', screen === SCREEN_PLAY);
    }
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw, buttons, toLogical, resize };
}
