(function () {
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) {
    tg.ready();
    tg.expand();
  }

  const cfg = window.GAME_CONFIG;
  const state = window.GAME_STATE;
  const engine = window.GAME_ENGINE;
  const renderer = window.GAME_RENDERER;

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = cfg.canvasWidth;
  canvas.height = cfg.canvasHeight;

  const roleEl = document.getElementById('hud-role');
  const timeEl = document.getElementById('hud-time');
  const coinsEl = document.getElementById('hud-coins');
  const actionBtn = document.getElementById('btn-action');

  const startOverlay = document.getElementById('start-overlay');
  const endOverlay = document.getElementById('end-overlay');
  const endTitleEl = document.getElementById('end-title');
  const endDescEl = document.getElementById('end-desc');

  function updateHUD() {
    roleEl.textContent = state.role === 'hider' ? 'Yashirinuvchi' : 'Qidiruvchi';
    timeEl.textContent = Math.max(0, Math.ceil(state.timeLeft));
    coinsEl.textContent = state.coins;

    if (state.role === 'hider') {
      const currentProp = cfg.props[state.player.propIndex % cfg.props.length];
      actionBtn.textContent = `Aylanish (${currentProp.label})`;
    } else {
      actionBtn.textContent = 'Tutish';
    }
  }

  function showOverlays() {
    if (state.mode === 'idle') {
      startOverlay.classList.remove('hidden');
      endOverlay.classList.add('hidden');
    } else if (state.mode === 'playing') {
      startOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
    } else if (state.mode === 'ended') {
      startOverlay.classList.add('hidden');
      endOverlay.classList.remove('hidden');

      if (state.role === 'hider') {
        if (state.winner === 'hiders' && state.player.alive) {
          endTitleEl.textContent = 'G‘alaba!';
          endDescEl.textContent = `Siz yashirinib qoldingiz va +${cfg.rewardPerWin} tanga oldingiz.`;
        } else {
          endTitleEl.textContent = 'Topildingiz!';
          endDescEl.textContent = 'Qidiruvchi sizni topdi. Yana urinib ko‘ring!';
        }
      } else {
        if (state.winner === 'seeker') {
          endTitleEl.textContent = 'G‘alaba!';
          endDescEl.textContent = `Barcha yashirinuvchilar topildi! +${cfg.rewardPerWin} tanga qo‘shildi.`;
        } else {
          endTitleEl.textContent = 'Vaqt tugadi';
          endDescEl.textContent = `Topilganlar: ${state.caughtCount} ta. Keyingi raundda omad!`;
        }
      }
    }
  }

  function startGame(role) {
    state.resetRound(role);
    updateHUD();
    showOverlays();
  }

  document.getElementById('btn-play-hider').addEventListener('click', () => startGame('hider'));
  document.getElementById('btn-play-seeker').addEventListener('click', () => startGame('seeker'));
  document.getElementById('btn-restart').addEventListener('click', () => {
    state.mode = 'idle';
    showOverlays();
  });

  actionBtn.addEventListener('click', () => {
    if (state.role === 'hider') {
      engine.cyclePlayerProp();
    } else {
      engine.triggerSeekerAction();
    }
    updateHUD();
  });

  function bindPadButton(id, keyName) {
    const btn = document.getElementById(id);
    const setKey = (val) => {
      state.keys[keyName] = val;
    };

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      setKey(true);
    });
    btn.addEventListener('pointerup', () => setKey(false));
    btn.addEventListener('pointerleave', () => setKey(false));
    btn.addEventListener('pointercancel', () => setKey(false));
  }

  bindPadButton('pad-up', 'up');
  bindPadButton('pad-down', 'down');
  bindPadButton('pad-left', 'left');
  bindPadButton('pad-right', 'right');

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') state.keys.up = true;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') state.keys.down = true;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.keys.right = true;
    if (e.code === 'Space') {
      if (state.role === 'hider') engine.cyclePlayerProp();
      else engine.triggerSeekerAction();
      updateHUD();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') state.keys.up = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') state.keys.down = false;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.keys.right = false;
  });

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    engine.update(dt);
    renderer.render(ctx);
    updateHUD();
    showOverlays();

    requestAnimationFrame(loop);
  }

  updateHUD();
  showOverlays();
  requestAnimationFrame(loop);
})();
                         
