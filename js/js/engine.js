window.GAME_ENGINE = {
  circleHitsRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return (dx * dx + dy * dy) < (r * r);
  },

  canMoveTo(x, y, radius) {
    const cfg = window.GAME_CONFIG;
    if (x - radius < 0 || x + radius > cfg.canvasWidth || y - radius < 0 || y + radius > cfg.canvasHeight) {
      return false;
    }
    const walls = window.GAME_MAP.walls;
    for (let i = 0; i < walls.length; i++) {
      if (this.circleHitsRect(x, y, radius, walls[i])) {
        return false;
      }
    }
    return true;
  },

  moveEntity(entity, dx, dy, speed, dt) {
    const len = Math.hypot(dx, dy);
    if (len === 0) return;

    const nx = (dx / len) * speed * dt;
    const ny = (dy / len) * speed * dt;

    if (this.canMoveTo(entity.x + nx, entity.y, entity.radius)) {
      entity.x += nx;
    }
    if (this.canMoveTo(entity.x, entity.y + ny, entity.radius)) {
      entity.y += ny;
    }
  },

  cyclePlayerProp() {
    const state = window.GAME_STATE;
    const props = window.GAME_CONFIG.props;
    if (state.mode !== 'playing' || state.role !== 'hider' || !state.player.alive) return;

    state.player.propIndex = (state.player.propIndex + 1) % props.length;
    state.player.disguised = true;
  },

  triggerSeekerAction() {
    const state = window.GAME_STATE;
    const cfg = window.GAME_CONFIG;
    if (state.mode !== 'playing' || state.role !== 'seeker') return;
    if (state.seeker.cooldown > 0) return;

    state.seeker.cooldown = 0.6;
    const reach = 42;

    if (state.player.alive) {
      const distPlayer = Math.hypot(state.player.x - state.seeker.x, state.player.y - state.seeker.y);
      if (distPlayer <= reach) {
        state.player.alive = false;
        state.caughtCount += 1;
        state.addCoins(cfg.rewardPerCatch);
      }
    }

    for (let i = 0; i < state.bots.length; i++) {
      const bot = state.bots[i];
      if (!bot.alive) continue;
      const distBot = Math.hypot(bot.x - state.seeker.x, bot.y - state.seeker.y);
      if (distBot <= reach) {
        bot.alive = false;
        state.caughtCount += 1;
        state.addCoins(cfg.rewardPerCatch);
      }
    }
  },

  updateBots(dt) {
    const state = window.GAME_STATE;
    const cfg = window.GAME_CONFIG;

    for (let i = 0; i < state.bots.length; i++) {
      const bot = state.bots[i];
      if (!bot.alive) continue;

      bot.moveTimer -= dt;
      if (bot.moveTimer <= 0) {
        const dirs = [
          [1, 0], [-1, 0], [0, 1], [0, -1],
          [1, 1], [-1, 1], [1, -1], [-1, -1],
          [0, 0]
        ];
        const pick = dirs[Math.floor(Math.random() * dirs.length)];
        bot.dirX = pick[0];
        bot.dirY = pick[1];
        bot.moveTimer = 0.7 + Math.random() * 1.4;
      }

      const prevX = bot.x;
      const prevY = bot.y;
      this.moveEntity(bot, bot.dirX, bot.dirY, cfg.botSpeed, dt);

      if (Math.hypot(bot.x - prevX, bot.y - prevY) < 0.05 && (bot.dirX !== 0 || bot.dirY !== 0)) {
        bot.moveTimer = 0;
      }
    }
  },

  updateSeeker(dt) {
    const state = window.GAME_STATE;
    const cfg = window.GAME_CONFIG;

    if (state.seeker.cooldown > 0) {
      state.seeker.cooldown = Math.max(0, state.seeker.cooldown - dt);
    }

    if (state.role === 'seeker') {
      let dx = 0;
      let dy = 0;
      if (state.keys.left) dx -= 1;
      if (state.keys.right) dx += 1;
      if (state.keys.up) dy -= 1;
      if (state.keys.down) dy += 1;
      this.moveEntity(state.seeker, dx, dy, cfg.seekerSpeed, dt);
      return;
    }

    let target = null;
    let bestDist = Infinity;

    if (state.player.alive) {
      const d = Math.hypot(state.player.x - state.seeker.x, state.player.y - state.seeker.y);
      bestDist = d;
      target = state.player;
    }

    for (let i = 0; i < state.bots.length; i++) {
      const bot = state.bots[i];
      if (!bot.alive) continue;
      const d = Math.hypot(bot.x - state.seeker.x, bot.y - state.seeker.y);
      if (d < bestDist) {
        bestDist = d;
        target = bot;
      }
    }

    if (target) {
      const dx = target.x - state.seeker.x;
      const dy = target.y - state.seeker.y;
      this.moveEntity(state.seeker, dx, dy, cfg.botSpeed * 1.05, dt);
    }

    if (state.seeker.cooldown === 0 && bestDist <= 28 && target) {
      target.alive = false;
      state.seeker.cooldown = 1.0;
    }
  },

  updatePlayerHider(dt) {
    const state = window.GAME_STATE;
    const cfg = window.GAME_CONFIG;
    if (state.role !== 'hider' || !state.player.alive) return;

    let dx = 0;
    let dy = 0;
    if (state.keys.left) dx -= 1;
    if (state.keys.right) dx += 1;
    if (state.keys.up) dy -= 1;
    if (state.keys.down) dy += 1;

    this.moveEntity(state.player, dx, dy, cfg.playerSpeed, dt);
  },

  checkRoundEnd() {
    const state = window.GAME_STATE;
    const cfg = window.GAME_CONFIG;
    if (state.mode !== 'playing') return;

    const aliveBots = state.bots.filter(b => b.alive).length;
    const anyHiderAlive = (state.role === 'hider' ? state.player.alive : false) || aliveBots > 0;

    if (!anyHiderAlive) {
      state.mode = 'ended';
      state.winner = 'seeker';
      if (state.role === 'seeker') {
        state.addCoins(cfg.rewardPerWin);
      }
      return;
    }

    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = 'ended';
      state.winner = 'hiders';
      if (state.role === 'hider' && state.player.alive) {
        state.addCoins(cfg.rewardPerWin);
      }
    }
  },

  update(dt) {
    const state = window.GAME_STATE;
    if (state.mode !== 'playing') return;

    state.timeLeft -= dt;
    this.updatePlayerHider(dt);
    this.updateBots(dt);
    this.updateSeeker(dt);
    this.checkRoundEnd();
  }
};
                       
