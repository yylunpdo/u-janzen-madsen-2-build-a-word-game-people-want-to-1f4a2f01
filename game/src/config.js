// The numbers and colours BACKWORDS is tuned with: rounds, the clock, lives and scoring.
export const ROUNDS = 10;
export const ROUND_SECONDS = 20;
export const LIVES = 3;
export const BASE_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 5;
export const STREAK_BONUS_PER_STEP = 10;
export const STREAK_BONUS_MAX = 50;
export const WRONG_GUESS_PENALTY = 10;
export const HINT_COST = 25;
export const SKIP_COST = 50;
export const PALINDROME_MULTIPLIER = 2;
export const BEST_KEY = 'backwords-best-score';

/** Fixed 1/60 s step, like the starter: the world advances in whole steps. */
export const STEP = 1 / 60;
/** How long a feedback banner stays on screen, in seconds. */
export const FEEDBACK_SECONDS = 1.6;
/** Pause between a correct answer and the next round, in seconds. */
export const ROUND_GAP_SECONDS = 1.4;

// The palette: ink paper, a warm card, amber for the twist, green and red for feedback.
export const COLORS = {
  background: '#14121f',
  panel: '#1e1b30',
  card: '#f5eeda',
  cardEdge: '#d9cba4',
  ink: '#241f2e',
  mutedInk: '#6b6280',
  amber: '#f2a541',
  amberDark: '#c47f1d',
  green: '#3fae6a',
  red: '#e05d4d',
  cream: '#f5eeda',
  softWhite: '#efe9dc',
};
