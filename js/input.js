const Input = {
  keys: {},
  mouse: { x: 400, y: 300, down: false, clicked: false },

  init() {
    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;
      const block = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'];
      if (block.includes(e.code)) e.preventDefault();
    });

    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    const canvas = document.getElementById('gameCanvas');

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (CONFIG.WIDTH  / rect.width);
      this.mouse.y = (e.clientY - rect.top)  * (CONFIG.HEIGHT / rect.height);
    });

    canvas.addEventListener('mousedown', e => {
      if (e.button === 0) { this.mouse.down = true; this.mouse.clicked = true; }
    });

    canvas.addEventListener('mouseup', e => {
      if (e.button === 0) this.mouse.down = false;
    });

    canvas.addEventListener('contextmenu', e => e.preventDefault());
  },

  isDown(code) { return !!this.keys[code]; },

  consumeClick() {
    const c = this.mouse.clicked;
    this.mouse.clicked = false;
    return c;
  },

  consumeKey(code) {
    if (this.keys[code]) { this.keys[code] = false; return true; }
    return false;
  }
};
