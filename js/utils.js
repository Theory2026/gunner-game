const Utils = {
  dist(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
  },

  angle(from, to) {
    return Math.atan2(to.y - from.y, to.x - from.x);
  },

  clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  },

  randRange(min, max) {
    return min + Math.random() * (max - min);
  },

  randInt(min, max) {
    return Math.floor(Utils.randRange(min, max + 1));
  },

  spawnEdge(w, h, margin) {
    const side = Utils.randInt(0, 3);
    switch (side) {
      case 0: return { x: Utils.randRange(0, w), y: -margin };
      case 1: return { x: w + margin, y: Utils.randRange(0, h) };
      case 2: return { x: Utils.randRange(0, w), y: h + margin };
      default: return { x: -margin, y: Utils.randRange(0, h) };
    }
  }
};
