window.GAME_RENDERER = {
  drawProp(ctx, x, y, prop, isPlayer = false) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.arc(0, 0, prop.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = isPlayer ? 2.5 : 1.5;
    ctx.strokeStyle = isPlayer ? '#58a6ff' : 'rgba(255, 255, 255, 0.25)';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(prop.label[0].toUpperCase(), 0, 0);

    ctx.restore();
  },

  drawSeeker(ctx, seeker) {
    ctx.save();
    ctx.translate(seeker.x, seeker.y);

    if (seeker.cooldown > 0.35) {
      ctx.strokeStyle = 'rgba(248, 81, 73, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#f85149';
    ctx.beginPath();
    ctx.arc(0, 0, seeker.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', 0, 0);

    ctx.restore();
  },

  render(ctx) {
    const cfg = window.GAME_CONFIG;
    const state = window.GAME_STATE;
    const map = window.GAME_MAP;

    ctx.clearRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= cfg.canvasWidth; x += 35) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, cfg.canvasHeight);
      ctx.stroke();
    }
    for (let y = 0; y <= cfg.canvasHeight; y += 35) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cfg.canvasWidth, y);
      ctx.stroke();
    }

    for (let i = 0; i < map.decoyProps.length; i++) {
      const decoy = map.decoyProps[i];
      const prop = cfg.props[decoy.propIndex % cfg.props.length];
      this.drawProp(ctx, decoy.x, decoy.y, prop, false);
    }

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < map.walls.length; i++) {
      const w = map.walls[i];
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    }

    for (let i = 0; i < state.bots.length; i++) {
      const bot = state.bots[i];
      if (!bot.alive) continue;
      const prop = cfg.props[bot.propIndex % cfg.props.length];
      this.drawProp(ctx, bot.x, bot.y, prop, false);
    }

    if (state.player.alive) {
      if (state.role === 'hider') {
        const prop = cfg.props[state.player.propIndex % cfg.props.length];
        this.drawProp(ctx, state.player.x, state.player.y, prop, true);
      } else {
        this.drawSeeker(ctx, state.player);
      }
    }

    if (state.role !== 'seeker') {
      this.drawSeeker(ctx, state.seeker);
    }
  }
};
