// Keyboard and mouse, read every frame. Arrows or WASD thrust, Space brakes, S scans,
// E docks and interacts, P pauses, M opens the contracts list. The mouse plots a route
// (click a world) and works the menus. Nothing here depends on the frame rate.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_SCAN = 'scan';
export const ACTION_DOCK = 'dock';
export const ACTION_MISSIONS = 'missions';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouse = { x: 0, y: 0, clicked: false, down: false };

  function codeOf(event) {
    return event.code;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(codeOf(event));
    keys.add(codeOf(event));
  });
  window.addEventListener('keyup', (event) => keys.delete(codeOf(event)));
  window.addEventListener('blur', () => keys.clear());

  function toLocal(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const p = toLocal(event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toLocal(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    mouse.clicked = true;
  });
  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  return {
    /** Thrust vector this frame, from keys held. */
    thrust() {
      let x = 0;
      let y = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
      return { x, y };
    },
    brake() {
      return keys.has('Space');
    },
    /** One-shot actions pressed since the last frame; each fires once. */
    actions() {
      const out = [];
      if (pressed.has('Enter') || pressed.has('Space')) out.push(ACTION_CONFIRM);
      if (pressed.has('KeyP') || pressed.has('Escape')) out.push(ACTION_PAUSE);
      if (pressed.has('KeyQ')) out.push(ACTION_SCAN);
      if (pressed.has('KeyE')) out.push(ACTION_DOCK);
      if (pressed.has('KeyM')) out.push(ACTION_MISSIONS);
      pressed.clear();
      return out;
    },
    mouse() {
      const m = { ...mouse };
      mouse.clicked = false;
      return m;
    },
  };
}
