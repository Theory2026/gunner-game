const UI = {
  blinkTimer: 0,
  blinkOn:    true,

  update(dt) {
    this.blinkTimer += dt;
    if (this.blinkTimer > 0.48) { this.blinkTimer = 0; this.blinkOn = !this.blinkOn; }
  },

  // ─── Screens ──────────────────────────────────────────────────────────────

  drawMenu(ctx, highScore) {
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    ctx.fillStyle = '#05050a';
    ctx.fillRect(0, 0, W, H);
    this._drawGrid(ctx);

    // Glow behind title
    const glow = ctx.createRadialGradient(W/2, H/2 - 80, 10, W/2, H/2 - 80, 200);
    glow.addColorStop(0, 'rgba(46,204,113,0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Title
    ctx.save();
    ctx.font = 'bold 80px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1a5c3a';
    ctx.fillText('GUNNER', W/2 + 3, H/2 - 77 + 3);
    ctx.fillStyle = '#2ecc71';
    ctx.fillText('GUNNER', W/2, H/2 - 77);
    ctx.restore();

    // Subtitle line
    ctx.save();
    ctx.font = '15px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#27ae60';
    ctx.fillText('— TOP-DOWN SHOOTER —', W/2, H/2 - 38);
    ctx.restore();

    // Divider
    ctx.strokeStyle = '#1a5c3a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W/2 - 160, H/2 - 24);
    ctx.lineTo(W/2 + 160, H/2 - 24);
    ctx.stroke();

    // Blink prompt
    if (this.blinkOn) {
      ctx.save();
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f1c40f';
      ctx.fillText('▶  PRESS ENTER TO PLAY  ◀', W/2, H/2 + 10);
      ctx.restore();
    }

    // Controls block
    ctx.save();
    ctx.font = '13px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5d6d7e';
    ctx.fillText('WASD / ARROWS — MOVE      MOUSE — AIM      CLICK — SHOOT', W/2, H/2 + 52);
    ctx.fillText('P / ESC — PAUSE', W/2, H/2 + 70);
    ctx.restore();

    // High score
    ctx.save();
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e67e22';
    ctx.fillText('HIGH SCORE  ' + String(highScore).padStart(6, '0'), W/2, H/2 + 116);
    ctx.restore();

    this._drawScanlines(ctx);
    this._drawVignette(ctx);
  },

  drawHUD(ctx, player, score, levelIdx, waveIdx, totalWaves) {
    const W = CONFIG.WIDTH;

    // ── HP bar ──
    const bw = 180, bh = 20;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(8, 8, bw + 4, bh + 4);
    const hpRatio = player.hp / player.maxHp;
    const hpColor = hpRatio > 0.5 ? '#27ae60' : hpRatio > 0.25 ? '#e67e22' : '#c0392b';
    ctx.fillStyle = hpColor;
    ctx.fillRect(10, 10, bw * hpRatio, bh);
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, bw, bh);
    ctx.fillStyle = '#ecf0f1';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HP  ' + player.hp + ' / ' + player.maxHp, 10 + bw / 2, 24);

    // ── Score ──
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(W - 140, 6, 132, 26);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(score).padStart(6, '0'), W - 12, 27);

    // ── Level / Wave ──
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(W/2 - 110, CONFIG.HEIGHT - 28, 220, 22);
    ctx.fillStyle = '#bdc3c7';
    ctx.font = '13px monospace';
    ctx.textAlign = 'center';
    const lvlName = LEVELS[levelIdx] ? LEVELS[levelIdx].name : '';
    ctx.fillText(lvlName + '  —  WAVE ' + (waveIdx + 1) + ' / ' + totalWaves, W/2, CONFIG.HEIGHT - 12);

    ctx.textAlign = 'left';
  },

  drawWaveClear(ctx, alpha) {
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * 2);
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1a5c3a';
    ctx.fillText('WAVE CLEARED!', W/2 + 2, H/2 - 8 + 2);
    ctx.fillStyle = '#2ecc71';
    ctx.fillText('WAVE CLEARED!', W/2, H/2 - 8);
    ctx.restore();
  },

  drawLevelComplete(ctx, levelIdx, score) {
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    ctx.fillStyle = 'rgba(0,5,0,0.88)';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.font = 'bold 52px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#145a32';
    ctx.fillText('LEVEL ' + (levelIdx + 1), W/2 + 2, H/2 - 66 + 2);
    ctx.fillText('COMPLETE!',               W/2 + 2, H/2 - 10 + 2);
    ctx.fillStyle = '#2ecc71';
    ctx.fillText('LEVEL ' + (levelIdx + 1), W/2, H/2 - 66);
    ctx.fillText('COMPLETE!',               W/2, H/2 - 10);
    ctx.restore();

    ctx.save();
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f1c40f';
    ctx.fillText('SCORE  ' + String(score).padStart(6, '0'), W/2, H/2 + 48);
    ctx.restore();

    if (this.blinkOn) {
      ctx.save();
      ctx.font = '17px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ecf0f1';
      ctx.fillText('PRESS ENTER TO CONTINUE', W/2, H/2 + 106);
      ctx.restore();
    }
    this._drawScanlines(ctx);
  },

  drawGameOver(ctx, score) {
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    ctx.fillStyle = 'rgba(18,0,0,0.90)';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7b241c';
    ctx.fillText('GAME OVER', W/2 + 3, H/2 - 34 + 3);
    ctx.fillStyle = '#e74c3c';
    ctx.fillText('GAME OVER', W/2, H/2 - 34);
    ctx.restore();

    ctx.save();
    ctx.font = '24px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f1c40f';
    ctx.fillText('SCORE  ' + String(score).padStart(6, '0'), W/2, H/2 + 36);
    ctx.restore();

    if (this.blinkOn) {
      ctx.save();
      ctx.font = '17px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bdc3c7';
      ctx.fillText('PRESS ENTER TO RETURN TO MENU', W/2, H/2 + 96);
      ctx.restore();
    }
    this._drawScanlines(ctx);
  },

  drawWin(ctx, score, newHighScore) {
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    ctx.fillStyle = 'rgba(5,4,0,0.92)';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.font = 'bold 72px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7d6608';
    ctx.fillText('YOU WIN!', W/2 + 3, H/2 - 70 + 3);
    ctx.fillStyle = '#f1c40f';
    ctx.fillText('YOU WIN!', W/2, H/2 - 70);
    ctx.restore();

    ctx.save();
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ecf0f1';
    ctx.fillText('FINAL SCORE  ' + String(score).padStart(6, '0'), W/2, H/2 + 6);
    ctx.restore();

    if (newHighScore) {
      ctx.save();
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e67e22';
      ctx.fillText('★  NEW HIGH SCORE!  ★', W/2, H/2 + 52);
      ctx.restore();
    }

    if (this.blinkOn) {
      ctx.save();
      ctx.font = '17px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bdc3c7';
      ctx.fillText('PRESS ENTER TO RETURN TO MENU', W/2, H/2 + 108);
      ctx.restore();
    }
    this._drawScanlines(ctx);
  },

  drawPause(ctx) {
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.font = 'bold 52px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ecf0f1';
    ctx.fillText('PAUSED', W/2, H/2 - 10);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#7f8c8d';
    ctx.fillText('PRESS P TO RESUME', W/2, H/2 + 44);
    ctx.restore();
  },

  drawCrosshair(ctx, x, y) {
    const s = 13;
    ctx.save();
    ctx.strokeStyle = '#e74c3c';
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(x - s, y); ctx.lineTo(x - 5, y);
    ctx.moveTo(x + 5, y); ctx.lineTo(x + s, y);
    ctx.moveTo(x, y - s); ctx.lineTo(x, y - 5);
    ctx.moveTo(x, y + 5); ctx.lineTo(x, y + s);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },

  // ─── Helpers ──────────────────────────────────────────────────────────────

  _drawGrid(ctx) {
    const sz = 40;
    ctx.strokeStyle = '#0e1420';
    ctx.lineWidth = 1;
    for (let x = 0; x <= CONFIG.WIDTH; x += sz) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CONFIG.HEIGHT); ctx.stroke();
    }
    for (let y = 0; y <= CONFIG.HEIGHT; y += sz) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CONFIG.WIDTH, y); ctx.stroke();
    }
  },

  _drawScanlines(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = 0; y < CONFIG.HEIGHT; y += 3) {
      ctx.fillRect(0, y, CONFIG.WIDTH, 1);
    }
  },

  _drawVignette(ctx) {
    const W = CONFIG.WIDTH, H = CONFIG.HEIGHT;
    const g = ctx.createRadialGradient(W/2, H/2, H * 0.28, W/2, H/2, H * 0.82);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
};
