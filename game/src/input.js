// Keyboard and mouse input: letters go to the answer line, Enter submits, H asks for a
// hint, S skips the round, P or Escape pauses, Space or Enter confirms on the title and
// end screens. Clicks land on the canvas and are read as positions the renderer maps to
// its buttons.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_HINT = 4;
export const ACTION_SKIP = 8;

/** Wire the canvas and the window to the game, and hand back the queues the loop reads. */
export function createInput(canvas) {
  const keys = [];
  const actions = [];
  const clicks = [];

  function onKey(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'Enter' || key === ' ') {
      actions.push(ACTION_CONFIRM);
      event.preventDefault();
      return;
    }
    if (key === 'Escape' || key === 'p' || key === 'P') {
      actions.push(ACTION_PAUSE);
      return;
    }
    if (key === 'h' || key === 'H') {
      actions.push(ACTION_HINT);
      return;
    }
    if (key === 's' || key === 'S') {
      actions.push(ACTION_SKIP);
      return;
    }
    if (key === 'Backspace') {
      keys.push('\b');
      event.preventDefault();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) keys.push(key.toUpperCase());
  }

  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    clicks.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onClick);

  /** The action flags pressed since the last read, OR-ed together. */
  function takeActions() {
    let flags = 0;
    while (actions.length > 0) flags |= actions.shift();
    return flags;
  }

  /** The typed letters since the last read, in order ('\b' means backspace). */
  function takeKeys() {
    return keys.splice(0, keys.length);
  }

  /** The click positions since the last read, in canvas pixels. */
  function takeClicks() {
    return clicks.splice(0, clicks.length);
  }

  return { takeActions, takeKeys, takeClicks };
}
