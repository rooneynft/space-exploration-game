// Starlight Prospectors — input: keyboard and mouse, nothing else.
// One clear job: turn keys and the pointer into one plain state object
// the game loop reads (thrust, steer, scan, dock, pause, confirm).

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    thrust: false,
    mouseSteer: false,
    mouseX: 0,
    mouseY: 0,
    scanPressed: false,
    dockPressed: false,
    pausePressed: false,
    confirmPressed: false,
  };

  function onKeyDown(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.key.toLowerCase());
    if (e.key === 'q' || e.key === 'Q' || e.key === ' ') state.scanPressed = true;
    if (e.key === 'e' || e.key === 'E') state.dockPressed = true;
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') state.pausePressed = true;
    if (e.key === 'Enter') state.confirmPressed = true;
  }
  function onKeyUp(e) {
    keys.delete(e.key.toLowerCase());
  }
  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = e.clientX - rect.left;
    state.mouseY = e.clientY - rect.top;
    state.mouseSteer = true;
  }
  function onMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = e.clientX - rect.left;
    state.mouseY = e.clientY - rect.top;
    state.mouseSteer = true;
    state.thrust = true;
    state.confirmPressed = true;
  }
  function onMouseUp() {
    state.thrust = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  // Called once a frame by the loop: fold the held keys into thrust,
  // then clear the one-shot presses so each counts exactly once.
  state.poll = () => {
    state.thrust = state.thrust || keys.has('w') || keys.has('arrowup');
    state.left = keys.has('a') || keys.has('arrowleft');
    state.right = keys.has('d') || keys.has('arrowright');
  };
  state.clearPresses = () => {
    state.scanPressed = false;
    state.dockPressed = false;
    state.pausePressed = false;
    state.confirmPressed = false;
    state.thrust = false;
  };
  return state;
}
