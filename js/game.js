const STATES = {
  MENU:           'menu',
  PLAYING:        'playing',
  WAVE_CLEAR:     'waveClear',
  LEVEL_COMPLETE: 'levelComplete',
  GAME_OVER:      'gameOver',
  WIN:            'win',
  PAUSED:         'paused'
};

class Game {
  constructor(canvas) {
    this.canvas    = canvas;
    this.ctx       = canvas.getContext('2d');
    this.state     = STATES.MENU;
    this.prevState = STATES.PLAYING;

    this.player    = null;
    this.enemies   = [];
    this.bullets   = [];
    this.particles = [];

    this.levelIdx  = 0;
    this.waveIdx   = 0;
    this.score     = 0;
    this.highScore = parseInt(localStorage.getItem('gunnerHighScore') || '0');
    this.newHighScore = false;

    this.waveClearTimer = 0;
    this.waveClearAlpha = 0;

    this.muzzleTimer = 0;
    this.muzzleX     = 0;
    this.muzzleY     = 0;

    this.lastTime = 0;
  }

  start() {
    Input.init();
    Audio.init();
    requestAnimationFrame(ts => this._loop(ts));
  }

  // ─── Loop ─────────────────────────────────────────────────────────────────

  _loop(timestamp) {
    let dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    dt = Math.min(dt, 0.1);

    this._update(dt);
    this._render();
    requestAnimationFrame(ts => this._loop(ts));
  }

  // ─── State transitions ────────────────────────────────────────────────────

  _startGame() {
    Audio.resume();
    this.levelIdx     = 0;
    this.score        = 0;
    this.newHighScore = false;
    this._startLevel();
    this.state = STATES.PLAYING;
  }

  _startLevel() {
    this.waveIdx   = 0;
    this.player    = new Player(CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2);
    this.enemies   = [];
    this.bullets   = [];
    this.particles = [];
    this._spawnWave();
  }

  _spawnWave() {
    const wave = LEVELS[this.levelIdx].waves[this.waveIdx];
    wave.enemies.forEach(group => {
      for (let i = 0; i < group.count; i++) {
        const pos = Utils.spawnEdge(CONFIG.WIDTH, CONFIG.HEIGHT, 55);
        this.enemies.push(new Enemy(pos.x, pos.y, group.type));
      }
    });
  }

  _endGame(won) {
    if (this.score > this.highScore) {
      this.highScore    = this.score;
      this.newHighScore = true;
      localStorage.setItem('gunnerHighScore', this.highScore);
    }
    if (won) {
      Audio.play('levelComplete');
      this.state = STATES.WIN;
    } else {
      Audio.play('gameOver');
      this.state = STATES.GAME_OVER;
    }
  }

  // ─── Update ───────────────────────────────────────────────────────────────

  _update(dt) {
    UI.update(dt);

    switch (this.state) {
      case STATES.MENU:
        if (Input.consumeKey('Enter') || Input.consumeKey('Space')) this._startGame();
        break;

      case STATES.PLAYING:
        this._updatePlaying(dt);
        // Pause
        if (Input.consumeKey('KeyP') || Input.consumeKey('Escape')) {
          this.prevState = STATES.PLAYING;
          this.state = STATES.PAUSED;
        }
        break;

      case STATES.WAVE_CLEAR:
        this.waveClearTimer -= dt;
        this.waveClearAlpha = Math.max(0, this.waveClearTimer / (CONFIG.WAVE_CLEAR_DELAY * 0.5));
        this._updateParticles(dt);
        this.bullets.forEach(b => b.update(dt));
        this.bullets = this.bullets.filter(b => !b.dead);
        this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);
        if (this.waveClearTimer <= 0) this._advanceWave();
        break;

      case STATES.LEVEL_COMPLETE:
        if (Input.consumeKey('Enter') || Input.consumeKey('Space')) {
          this.levelIdx++;
          this._startLevel();
          this.state = STATES.PLAYING;
        }
        break;

      case STATES.GAME_OVER:
        if (Input.consumeKey('Enter') || Input.consumeKey('Space')) this.state = STATES.MENU;
        break;

      case STATES.WIN:
        if (Input.consumeKey('Enter') || Input.consumeKey('Space')) this.state = STATES.MENU;
        break;

      case STATES.PAUSED:
        if (Input.consumeKey('KeyP') || Input.consumeKey('Escape')) this.state = this.prevState;
        break;
    }
  }

  _updatePlaying(dt) {
    this.player.update(dt);

    // Shooting (auto-fire while button held)
    if (Input.mouse.down) {
      const bullet = this.player.tryShoot();
      if (bullet) {
        this.bullets.push(bullet);
        this.muzzleTimer = 0.07;
        this.muzzleX     = bullet.x;
        this.muzzleY     = bullet.y;
      }
    }
    this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);

    this.enemies.forEach(e => e.update(dt, this.player));
    this.bullets.forEach(b => b.update(dt));

    // Bullet ↔ enemy collisions
    for (const bullet of this.bullets) {
      if (bullet.dead) continue;
      for (const enemy of this.enemies) {
        if (enemy.dead) continue;
        if (Utils.dist(bullet, enemy) < bullet.radius + enemy.radius) {
          enemy.takeDamage(1);
          bullet.dead = true;
          if (enemy.dead) {
            this.score += enemy.score;
            this.particles.push(...spawnDeathParticles(enemy.x, enemy.y, enemy.color));
          }
          break;
        }
      }
    }

    // Enemy ↔ player collisions
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      if (Utils.dist(enemy, this.player) < enemy.radius + this.player.radius) {
        this.player.takeDamage(1);
      }
    }

    this.bullets = this.bullets.filter(b => !b.dead);
    this.enemies = this.enemies.filter(e => !e.dead);
    this._updateParticles(dt);

    if (this.player.dead) { this._endGame(false); return; }

    if (this.enemies.length === 0) {
      Audio.play('waveClear');
      this.state          = STATES.WAVE_CLEAR;
      this.waveClearTimer = CONFIG.WAVE_CLEAR_DELAY;
      this.waveClearAlpha = 1;
    }
  }

  _advanceWave() {
    this.waveIdx++;
    const level = LEVELS[this.levelIdx];
    if (this.waveIdx >= level.waves.length) {
      if (this.levelIdx >= LEVELS.length - 1) {
        this._endGame(true);
      } else {
        Audio.play('levelComplete');
        this.state = STATES.LEVEL_COMPLETE;
      }
    } else {
      this._spawnWave();
      this.state = STATES.PLAYING;
    }
  }

  _updateParticles(dt) {
    this.particles.forEach(p => p.update(dt));
    this.particles = this.particles.filter(p => !p.dead);
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  _render() {
    const ctx = this.ctx;
    ctx.fillStyle = '#07070f';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    switch (this.state) {
      case STATES.MENU:
        UI.drawMenu(ctx, this.highScore);
        break;

      case STATES.PLAYING:
      case STATES.WAVE_CLEAR:
      case STATES.PAUSED:
        this._renderGame(ctx);
        if (this.state === STATES.WAVE_CLEAR) {
          UI.drawWaveClear(ctx, this.waveClearAlpha);
        }
        if (this.state === STATES.PAUSED) {
          UI.drawPause(ctx);
        }
        break;

      case STATES.LEVEL_COMPLETE:
        this._renderGame(ctx);
        UI.drawLevelComplete(ctx, this.levelIdx, this.score);
        break;

      case STATES.GAME_OVER:
        this._renderGame(ctx);
        UI.drawGameOver(ctx, this.score);
        break;

      case STATES.WIN:
        UI.drawWin(ctx, this.score, this.newHighScore);
        break;
    }
  }

  _renderGame(ctx) {
    UI._drawGrid(ctx);

    // Particles (drawn behind entities)
    this.particles.forEach(p => p.draw(ctx));

    // Enemies
    this.enemies.forEach(e => e.draw(ctx));

    // Bullets
    this.bullets.forEach(b => b.draw(ctx));

    // Muzzle flash
    if (this.muzzleTimer > 0 && this.player) {
      const a = this.muzzleTimer / 0.07;
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#fff7cc';
      ctx.beginPath();
      ctx.arc(this.muzzleX, this.muzzleY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a * 0.5;
      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.arc(this.muzzleX, this.muzzleY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Player
    if (this.player) this.player.draw(ctx);

    // HUD
    if (this.player) {
      const level      = LEVELS[this.levelIdx];
      const waveDisplay = Math.min(this.waveIdx, level.waves.length - 1);
      UI.drawHUD(ctx, this.player, this.score, this.levelIdx, waveDisplay, level.waves.length);
    }

    UI._drawScanlines(ctx);

    // Crosshair (hide during overlays that cover the canvas)
    if (this.state === STATES.PLAYING || this.state === STATES.WAVE_CLEAR) {
      UI.drawCrosshair(ctx, Input.mouse.x, Input.mouse.y);
    }
  }
}

// ─── Boot ─────────────────────────────────────────────────────────────────────

window.addEventListener('load', () => {
  const canvas  = document.getElementById('gameCanvas');
  canvas.width  = CONFIG.WIDTH;
  canvas.height = CONFIG.HEIGHT;
  canvas.style.cursor = 'none';

  const game = new Game(canvas);
  game.start();
});
