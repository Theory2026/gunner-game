// ─── Player ──────────────────────────────────────────────────────────────────

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius       = CONFIG.PLAYER_RADIUS;
    this.hp           = CONFIG.PLAYER_MAX_HP;
    this.maxHp        = CONFIG.PLAYER_MAX_HP;
    this.dead         = false;
    this.angle        = 0;
    this.fireTimer    = 0;
    this.invTimer     = 0;
    this.hitFlash     = 0;
    this.walkTimer    = 0;
    this.walkFrame    = 0;
    this.isMoving     = false;
    this.recoilOffset = 0;
    this.recoilTimer  = 0;
  }

  update(dt) {
    let dx = 0, dy = 0;
    if (Input.isDown('ArrowLeft')  || Input.isDown('KeyA')) dx -= 1;
    if (Input.isDown('ArrowRight') || Input.isDown('KeyD')) dx += 1;
    if (Input.isDown('ArrowUp')    || Input.isDown('KeyW')) dy -= 1;
    if (Input.isDown('ArrowDown')  || Input.isDown('KeyS')) dy += 1;

    this.isMoving = dx !== 0 || dy !== 0;
    if (this.isMoving) {
      const len = Math.sqrt(dx * dx + dy * dy);
      dx /= len; dy /= len;
      this.x += dx * CONFIG.PLAYER_SPEED * dt;
      this.y += dy * CONFIG.PLAYER_SPEED * dt;
      this.x = Utils.clamp(this.x, this.radius, CONFIG.WIDTH  - this.radius);
      this.y = Utils.clamp(this.y, this.radius, CONFIG.HEIGHT - this.radius);

      this.walkTimer += dt;
      if (this.walkTimer > 0.14) { this.walkTimer = 0; this.walkFrame ^= 1; }
    }

    this.angle = Utils.angle(this, Input.mouse);

    if (this.fireTimer  > 0) this.fireTimer  -= dt;
    if (this.invTimer   > 0) this.invTimer   -= dt;
    if (this.hitFlash   > 0) this.hitFlash   -= dt;
    if (this.recoilTimer > 0) {
      this.recoilTimer -= dt;
      if (this.recoilTimer <= 0) this.recoilOffset = 0;
    }
  }

  tryShoot() {
    if (this.fireTimer > 0) return null;
    this.fireTimer    = CONFIG.FIRE_RATE;
    this.recoilOffset = 3;
    this.recoilTimer  = 0.07;
    Audio.play('shoot');
    const tipX = this.x + Math.cos(this.angle) * 20;
    const tipY = this.y + Math.sin(this.angle) * 20;
    return new Bullet(tipX, tipY, this.angle);
  }

  takeDamage(amount) {
    if (this.invTimer > 0) return;
    this.hp       -= amount;
    this.hitFlash  = 0.12;
    this.invTimer  = CONFIG.PLAYER_INVINCIBLE_TIME;
    Audio.play('playerHit');
    if (this.hp <= 0) { this.hp = 0; this.dead = true; }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.hitFlash > 0 && Math.floor(this.hitFlash / 0.04) % 2 === 0) {
      ctx.globalAlpha = 0.35;
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(2, 14, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    this._drawLegs(ctx);

    // Body
    ctx.fillStyle = '#1a6b3c';
    ctx.fillRect(-8, -6, 16, 14);
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(-7, -5, 7, 5);   // highlight patch
    ctx.fillStyle = '#145a32';
    ctx.fillRect(0, -6, 8, 4);

    // Head
    ctx.fillStyle = '#d4a857';
    ctx.fillRect(-5, -14, 10, 9);
    // Helmet
    ctx.fillStyle = '#1a6b3c';
    ctx.fillRect(-5, -14, 10, 4);
    // Eyes
    ctx.fillStyle = '#1a252f';
    ctx.fillRect(-3, -10, 2, 2);
    ctx.fillRect(1,  -10, 2, 2);

    // Gun arm (rotated)
    ctx.rotate(this.angle);
    const r = -this.recoilOffset;
    ctx.fillStyle = '#555';
    ctx.fillRect(6 + r, -3, 16, 6);   // barrel
    ctx.fillStyle = '#888';
    ctx.fillRect(4 + r, -4, 10, 8);   // body
    ctx.fillStyle = '#444';
    ctx.fillRect(8 + r, 2, 6, 4);     // grip

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  _drawLegs(ctx) {
    const f = this.isMoving ? this.walkFrame : 0;
    ctx.fillStyle = '#145a32';
    ctx.fillRect(-7, 7, 5, f === 0 ? 9 : 7);
    ctx.fillRect( 2, 7, 5, f === 0 ? 7 : 9);
    ctx.fillStyle = '#1e4d20';
    ctx.fillRect(-7, f === 0 ? 15 : 13, 5, 2);
    ctx.fillRect( 2, f === 0 ? 13 : 15, 5, 2);
  }
}

// ─── Bullet ───────────────────────────────────────────────────────────────────

class Bullet {
  constructor(x, y, angle) {
    this.x      = x;
    this.y      = y;
    this.vx     = Math.cos(angle) * CONFIG.BULLET_SPEED;
    this.vy     = Math.sin(angle) * CONFIG.BULLET_SPEED;
    this.radius = CONFIG.BULLET_RADIUS;
    this.dead   = false;
    this.trail  = [];
  }

  update(dt) {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 6) this.trail.shift();
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < -30 || this.x > CONFIG.WIDTH  + 30 ||
        this.y < -30 || this.y > CONFIG.HEIGHT + 30) {
      this.dead = true;
    }
  }

  draw(ctx) {
    for (let i = 0; i < this.trail.length; i++) {
      const a = (i / this.trail.length) * 0.45;
      const r = this.radius * (i / this.trail.length) * 0.7;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#e67e22';
      ctx.beginPath();
      ctx.arc(this.trail[i].x, this.trail[i].y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x - 1, this.y - 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ─── Enemy ────────────────────────────────────────────────────────────────────

class Enemy {
  constructor(x, y, type) {
    const cfg     = CONFIG.ENEMY_TYPES[type];
    this.x        = x;
    this.y        = y;
    this.type     = type;
    this.color    = cfg.color;
    this.dark     = cfg.darkColor;
    this.size     = cfg.size;
    this.radius   = cfg.radius;
    this.speed    = cfg.speed;
    this.hp       = cfg.hp;
    this.maxHp    = cfg.hp;
    this.score    = cfg.score;
    this.dead     = false;
    this.hitFlash = 0;
    this.walkTimer = 0;
    this.walkFrame = 0;
    this.facingAngle = 0;
    this.zigTimer = 0;
  }

  update(dt, player) {
    const angle = Utils.angle(this, player);
    this.facingAngle = angle;

    let vx = Math.cos(angle) * this.speed;
    let vy = Math.sin(angle) * this.speed;

    if (this.type === 'runner') {
      this.zigTimer += dt * 4.5;
      const perp = angle + Math.PI / 2;
      const zz   = Math.sin(this.zigTimer) * 55;
      vx += Math.cos(perp) * zz;
      vy += Math.sin(perp) * zz;
    }

    this.x += vx * dt;
    this.y += vy * dt;

    this.walkTimer += dt;
    if (this.walkTimer > 0.18) { this.walkTimer = 0; this.walkFrame ^= 1; }

    if (this.hitFlash > 0) this.hitFlash -= dt;
  }

  takeDamage(amount) {
    this.hp      -= amount;
    this.hitFlash = 0.09;
    Audio.play('enemyHit');
    if (this.hp <= 0) { this.dead = true; Audio.play('enemyDeath'); }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.facingAngle + Math.PI / 2);

    const flash = this.hitFlash > 0;

    switch (this.type) {
      case 'grunt':  this._drawGrunt(ctx, flash);  break;
      case 'runner': this._drawRunner(ctx, flash); break;
      case 'brute':  this._drawBrute(ctx, flash);  break;
    }

    ctx.restore();

    // HP bar (only when damaged)
    if (this.hp < this.maxHp) {
      const bw = this.size * 1.8, bh = 4;
      const bx = this.x - bw / 2, by = this.y - this.size - 10;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(bx, by, bw * (this.hp / this.maxHp), bh);
    }
  }

  _drawGrunt(ctx, flash) {
    const s = this.size;
    const h = s / 2;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(1, h + 3, s * 0.55, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs
    const lOff = this.walkFrame === 0 ? 2 : 0;
    ctx.fillStyle = this.dark;
    ctx.fillRect(-h, h - 2, s / 3, 8 + lOff);
    ctx.fillRect(h / 2, h - 2, s / 3, 8 + (2 - lOff));
    // Body
    ctx.fillStyle = flash ? '#fff' : this.color;
    ctx.fillRect(-h, -h, s, s);
    ctx.fillStyle = flash ? '#fff' : this.dark;
    ctx.fillRect(-h, -h, h, s / 3);
    // Eyes
    ctx.fillStyle = flash ? '#f00' : '#1a252f';
    ctx.fillRect(-s / 4, -h + 4, 3, 3);
    ctx.fillRect( s / 6, -h + 4, 3, 3);
  }

  _drawRunner(ctx, flash) {
    const s = this.size;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, s + 2, s * 0.45, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body (triangle/diamond shape)
    ctx.fillStyle = flash ? '#fff' : this.color;
    ctx.beginPath();
    ctx.moveTo(0, -s - 2);
    ctx.lineTo( s / 2 + 1, s / 2);
    ctx.lineTo(-s / 2 - 1, s / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = flash ? '#fff' : this.dark;
    ctx.fillRect(-3, -s + 1, 6, s / 2);
    // Eye slit
    ctx.fillStyle = flash ? '#f00' : '#111';
    ctx.fillRect(-4, -s / 2, 8, 2);
  }

  _drawBrute(ctx, flash) {
    const s = this.size;
    const h = s / 2;
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(1, h + 4, s * 0.6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs
    const lOff = this.walkFrame === 0 ? 3 : 0;
    ctx.fillStyle = this.dark;
    ctx.fillRect(-h, h - 2, s / 3 + 2, 10 + lOff);
    ctx.fillRect( h / 2 - 2, h - 2, s / 3 + 2, 10 + (3 - lOff));
    // Body
    ctx.fillStyle = flash ? '#fff' : this.color;
    ctx.fillRect(-h, -h, s, s);
    ctx.fillStyle = flash ? '#ddd' : this.dark;
    ctx.fillRect(-h, -h, s, s / 3);
    // Horns
    ctx.fillStyle = flash ? '#ddd' : this.dark;
    ctx.fillRect(-h - 5, -h - 7, 5, 9);
    ctx.fillRect( h,     -h - 7, 5, 9);
    // Eyes (glowing red)
    ctx.fillStyle = flash ? '#fff' : '#e74c3c';
    ctx.fillRect(-h / 2, -h + 5, 5, 4);
    ctx.fillRect( h / 4, -h + 5, 5, 4);
    // Mouth
    ctx.fillStyle = this.dark;
    ctx.fillRect(-h / 2, -2, s - 4, 2);
  }
}

// ─── Particle ─────────────────────────────────────────────────────────────────

class Particle {
  constructor(x, y, color) {
    const angle  = Math.random() * Math.PI * 2;
    const speed  = Utils.randRange(50, CONFIG.PARTICLE_SPEED);
    this.x       = x;
    this.y       = y;
    this.vx      = Math.cos(angle) * speed;
    this.vy      = Math.sin(angle) * speed;
    this.color   = color;
    this.life    = CONFIG.PARTICLE_LIFE * Utils.randRange(0.6, 1.3);
    this.maxLife = this.life;
    this.dead    = false;
    this.size    = Utils.randRange(3, 7);
    this.gravity = Utils.randRange(20, 60);
  }

  update(dt) {
    this.vy += this.gravity * dt;
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.vx *= 0.94;
    this.vy *= 0.94;
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
  }

  draw(ctx) {
    const a = Math.max(0, this.life / this.maxLife);
    ctx.globalAlpha = a;
    ctx.fillStyle = this.color;
    const s = this.size * a;
    ctx.fillRect(this.x - s / 2, this.y - s / 2, s, s);
    ctx.globalAlpha = 1;
  }
}

function spawnDeathParticles(x, y, color) {
  const out = [];
  for (let i = 0; i < CONFIG.PARTICLE_COUNT; i++) out.push(new Particle(x, y, color));
  // A few brighter sparks
  for (let i = 0; i < 4; i++) out.push(new Particle(x, y, '#fff'));
  return out;
}
