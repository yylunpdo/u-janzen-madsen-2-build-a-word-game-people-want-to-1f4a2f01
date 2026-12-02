// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world, so the frame is what a short game really looks like and
// the same seed always gives the same frame. The play scene answers the first round
// correctly, then stages the second round mid-answer: two letters typed, a hint spent,
// the clock part run down and the correct-answer banner still showing — the state a real
// player is in a few seconds into a round.
import { FEEDBACK_SECONDS, STEP } from './config.js';
import { PHASE_GAP, PHASE_OVER, PHASE_PLAY } from './world.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Step the world forward by `seconds`, in fixed steps, stopping at the over screen. */
function advance(world, seconds) {
  const steps = Math.ceil(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    if (world.step(STEP) & EVENT_OVER) break;
    if (world.state.phase === PHASE_OVER) break;
  }
}

/** Step until the world leaves the gap and a new round opens (or the run ends). */
function advanceGap(world) {
  for (let index = 0; index < 600; index += 1) {
    if (world.state.phase === PHASE_PLAY || world.state.phase === PHASE_OVER) return;
    world.step(STEP);
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Round one: answer it right, straight away.
    world.startRound(0);
    const first = world.round();
    world.submitGuess(first.to);
    const banner = world.state.feedback ? world.state.feedback.text : '';
    advanceGap(world);
    // Round two, mid-answer: a hint spent, two letters typed, the clock part run down.
    const second = world.round();
    world.state.typed = second.to.slice(0, 2);
    world.state.hintUsed = true;
    world.state.timeLeft = 13.5;
    world.state.feedback = { kind: 'correct', text: banner };
    world.state.feedbackT = FEEDBACK_SECONDS;
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  // The end scene: six rounds answered right, three timed out, so the run ends on lives.
  world.startRound(0);
  for (let index = 0; index < world.state.rounds.length; index += 1) {
    if (world.state.phase === PHASE_OVER) break;
    if (world.state.phase !== PHASE_PLAY) break;
    const current = world.round();
    if (index === 2 || index === 5 || index === 8) {
      // Let the clock run out, then let the gap run out so the next round opens.
      advance(world, 21);
      advanceGap(world);
    } else {
      world.submitGuess(current.to);
      advanceGap(world);
    }
  }
  if (world.state.phase !== PHASE_OVER) {
    // The last round was answered: let its gap run out so the over screen shows.
    advance(world, 3);
  }
  return { screen: SCREEN_OVER, best: world.state.score };
}
