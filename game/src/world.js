// The game itself: ten rounds of BACKWORDS, a clock, three lives, a streak and a score.
// A round shows one word; the player types the word it becomes when read backwards. A
// palindrome bonus round reads the same backwards, so its answer is the word itself and it
// pays double. The world knows nothing about the screen: it only moves the state forward,
// and the renderer paints whatever is there.
import {
  BASE_POINTS,
  FEEDBACK_SECONDS,
  HINT_COST,
  LIVES,
  PALINDROME_MULTIPLIER,
  ROUND_GAP_SECONDS,
  ROUND_SECONDS,
  ROUNDS,
  SKIP_COST,
  STREAK_BONUS_MAX,
  STREAK_BONUS_PER_STEP,
  TIME_BONUS_PER_SECOND,
  WRONG_GUESS_PENALTY,
} from './config.js';
import { PAIRS_A, PAIRS_B, PAIRS_C, PALINDROMES } from './words.js';
import { pick } from './random.js';

export const EVENT_CORRECT = 1;
export const EVENT_WRONG = 2;
export const EVENT_TIMEOUT = 4;
export const EVENT_OVER = 8;

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_GAP = 'gap';
export const PHASE_OVER = 'over';

/**
 * Build the ten rounds for a run: three easy pairs, three medium, three hard, and one
 * palindrome bonus round in the middle, each tier shuffled by the run's seed.
 */
export function buildRounds(random) {
  const rounds = [
    ...pick(PAIRS_A, 3, random).map((pair) => ({ ...pair, bonus: false })),
    ...pick(PAIRS_B, 3, random).map((pair) => ({ ...pair, bonus: false })),
    ...pick(PAIRS_C, 3, random).map((pair) => ({ ...pair, bonus: false })),
  ];
  const bonus = { ...pick(PALINDROMES, 1, random)[0], bonus: true };
  rounds.splice(4, 0, bonus);
  return rounds;
}

/** A fresh world for one run, wired to the seeded random that built its rounds. */
export function createWorld(random) {
  const state = {
    phase: PHASE_TITLE,
    rounds: [],
    roundIndex: 0,
    lives: LIVES,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    guesses: 0,
    typed: '',
    timeLeft: ROUND_SECONDS,
    hintUsed: false,
    feedback: null,
    feedbackT: 0,
    gapT: 0,
    over: false,
  };

  /** Start a run from the top: fresh rounds, full lives, an empty score. */
  function reset() {
    state.phase = PHASE_TITLE;
    state.rounds = buildRounds(random);
    state.roundIndex = 0;
    state.lives = LIVES;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.correct = 0;
    state.guesses = 0;
    state.typed = '';
    state.timeLeft = ROUND_SECONDS;
    state.hintUsed = false;
    state.feedback = null;
    state.feedbackT = 0;
    state.gapT = 0;
    state.over = false;
  }

  /** The round being played, or the last one once the run is over. */
  function round() {
    return state.rounds[Math.min(state.roundIndex, state.rounds.length - 1)];
  }

  /** Open a round: a full clock, a clear input line, no hint spent yet. */
  function startRound(index) {
    state.roundIndex = index;
    state.typed = '';
    state.timeLeft = ROUND_SECONDS;
    state.hintUsed = false;
    state.feedback = null;
    state.feedbackT = 0;
    state.phase = PHASE_PLAY;
  }

  /** Leave the play screen for the gap that leads to the next round or the end. */
  function toGap() {
    state.phase = PHASE_GAP;
    state.gapT = ROUND_GAP_SECONDS;
  }

  /** End the run: the over screen shows the final score. */
  function endRun() {
    state.phase = PHASE_OVER;
    state.over = true;
  }

  /**
   * Advance the world by `dt` seconds. The clock only runs while a round is being played;
   * the gap counts down to the next round, and feedback fades on its own timer.
   */
  function step(dt) {
    if (state.feedbackT > 0) state.feedbackT = Math.max(0, state.feedbackT - dt);
    if (state.phase === PHASE_PLAY) {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      if (state.timeLeft <= 0) return timeout();
    }
    if (state.phase === PHASE_GAP) {
      state.gapT -= dt;
      if (state.gapT <= 0) {
        if (state.lives <= 0 || state.roundIndex + 1 >= state.rounds.length) endRun();
        else startRound(state.roundIndex + 1);
      }
    }
    return 0;
  }

  /** The clock ran out: lose a life, show the answer, and move to the gap. */
  function timeout() {
    state.lives -= 1;
    state.streak = 0;
    state.feedback = {
      kind: 'timeout',
      text: `Time! The answer was ${round().to}.`,
    };
    state.feedbackT = FEEDBACK_SECONDS;
    toGap();
    return EVENT_TIMEOUT;
  }

  /**
   * Judge one typed guess. A right answer pays the base points plus a time bonus and a
   * streak bonus (doubled on a palindrome bonus round); a wrong one costs points and the
   * player tries again on the same word.
   */
  function submitGuess(word) {
    if (state.phase !== PHASE_PLAY) return 0;
    const guess = word.trim().toUpperCase();
    if (guess.length === 0) return 0;
    state.guesses += 1;
    const current = round();
    if (guess === current.to) {
      state.correct += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const timeBonus = Math.ceil(state.timeLeft) * TIME_BONUS_PER_SECOND;
      const streakBonus = Math.min(state.streak, 5) * STREAK_BONUS_PER_STEP;
      const cappedStreak = Math.min(streakBonus, STREAK_BONUS_MAX);
      let points = BASE_POINTS + timeBonus + cappedStreak;
      if (current.bonus) points *= PALINDROME_MULTIPLIER;
      state.score += points;
      state.feedback = {
        kind: 'correct',
        text: current.bonus
          ? `Mirror! ${current.to} reads the same both ways — ${current.clue}! +${points}`
          : `Yes! ${current.to} — ${current.clue}! +${points}`,
      };
      state.feedbackT = FEEDBACK_SECONDS;
      state.typed = '';
      toGap();
      return EVENT_CORRECT;
    }
    state.score = Math.max(0, state.score - WRONG_GUESS_PENALTY);
    state.streak = 0;
    state.feedback = {
      kind: 'wrong',
      text: `Not quite — try again (−${WRONG_GUESS_PENALTY} pts)`,
    };
    state.feedbackT = FEEDBACK_SECONDS;
    state.typed = '';
    return EVENT_WRONG;
  }

  /** Spend points to reveal the answer's first letter, once per round. */
  function useHint() {
    if (state.phase !== PHASE_PLAY || state.hintUsed) return false;
    state.hintUsed = true;
    state.score = Math.max(0, state.score - HINT_COST);
    state.feedback = {
      kind: 'info',
      text: `Hint: the answer starts with “${round().to[0]}” (−${HINT_COST} pts)`,
    };
    state.feedbackT = FEEDBACK_SECONDS;
    return true;
  }

  /** Give up this round for points and move on; a timeout never costs a life this way. */
  function skipRound() {
    if (state.phase !== PHASE_PLAY) return false;
    state.score = Math.max(0, state.score - SKIP_COST);
    state.streak = 0;
    state.feedback = {
      kind: 'info',
      text: `Skipped — the answer was ${round().to} (−${SKIP_COST} pts)`,
    };
    state.feedbackT = FEEDBACK_SECONDS;
    state.typed = '';
    toGap();
    return true;
  }

  /** Accuracy across the whole run, as a whole percent. */
  function accuracy() {
    if (state.guesses === 0) return 0;
    return Math.round((state.correct / state.guesses) * 100);
  }

  return { state, reset, round, startRound, step, submitGuess, useHint, skipRound, accuracy };
}
