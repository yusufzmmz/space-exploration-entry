// LUMENFALL — keyboard and mouse. One job: read the player's hands.
export function createInput() {
  return {
    up: false, down: false, left: false, right: false, brake: false,
    pressed: {}, // edge-triggered keys, consumed by the game each step
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
  };
}

const KEY_MAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'brake',
};

export function attachInput(input, element) {
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    const dir = KEY_MAP[e.code];
    if (dir) {
      input[dir] = true;
      return;
    }
    if (!e.repeat) input.pressed[e.code] = true;
  });
  window.addEventListener('keyup', (e) => {
    const dir = KEY_MAP[e.code];
    if (dir) input[dir] = false;
  });
  element.addEventListener('mousemove', (e) => {
    const rect = element.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * (element.width / rect.width);
    input.mouse.y = (e.clientY - rect.top) * (element.height / rect.height);
  });
  element.addEventListener('click', (e) => {
    const rect = element.getBoundingClientRect();
    input.mouse.clickX = (e.clientX - rect.left) * (element.width / rect.width);
    input.mouse.clickY = (e.clientY - rect.top) * (element.height / rect.height);
    input.mouse.clicked = true;
  });
  window.addEventListener('blur', () => {
    input.up = input.down = input.left = input.right = input.brake = false;
  });
}

export function wasPressed(input, code) {
  if (input.pressed[code]) {
    delete input.pressed[code];
    return true;
  }
  return false;
}

export function consumeClick(input) {
  if (input.mouse.clicked) {
    input.mouse.clicked = false;
    return { x: input.mouse.clickX, y: input.mouse.clickY };
  }
  return null;
}
