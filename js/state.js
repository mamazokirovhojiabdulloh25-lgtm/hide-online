window.GAME_STATE = {
  mode: 'idle',
  role: 'hider',
  timeLeft: 60,
  coins: Number(localStorage.getItem('hide_online_coins') || 0),
  caughtCount: 0,
  winner: null,
  player: {
    x: 210,
    y: 460,
    radius: 15,
    propIndex: 0,
    disguised: true,
    alive: true
  },
  seeker: {
    x: 210,
    y: 90,
    radius: 16,
    cooldown: 0
  },
  bots: [],
  keys: {
    up: false,
    down: false,
    left: false,
    right: false
  },

  addCoins(amount) {
    this.coins += amount;
    localStorage.setItem('hide_online_coins', String(this.coins));
  },

  resetRound(role) {
    const cfg = window.GAME_CONFIG;
    this.mode = 'playing';
    this.role = role;
    this.timeLeft = cfg.roundDuration;
    this.caughtCount = 0;
    this.winner = null;

    this.player.x = 210;
    this.player.y = role === 'hider' ? 465 : 95;
    this.player.propIndex = 0;
    this.player.disguised = role === 'hider';
    this.player.alive = true;

    this.seeker.x = 210;
    this.seeker.y = role === 'seeker' ? 465 : 95;
    this.seeker.cooldown = 0;

    this.bots = [
      { id: 'b1', x: 95, y: 340, radius: 15, propIndex: 1, alive: true, dirX: 1, dirY: 0, moveTimer: 1.2 },
      { id: 'b2', x: 325, y: 340, radius: 15, propIndex: 2, alive: true, dirX: -1, dirY: 0, moveTimer: 1.5 },
      { id: 'b3', x: 210, y: 260, radius: 15, propIndex: 3, alive: true, dirX: 0, dirY: 1, moveTimer: 1.0 }
    ];
  }
};
  
