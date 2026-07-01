const CONFIG = {
  WIDTH: 800,
  HEIGHT: 600,

  PLAYER_SPEED: 200,
  PLAYER_MAX_HP: 10,
  PLAYER_RADIUS: 12,
  PLAYER_INVINCIBLE_TIME: 1.0,

  FIRE_RATE: 0.12,
  BULLET_SPEED: 520,
  BULLET_RADIUS: 4,

  ENEMY_TYPES: {
    grunt:  { color: '#c0392b', darkColor: '#922b21', size: 20, radius: 10, speed: 80,  hp: 2, score: 10 },
    runner: { color: '#d4ac0d', darkColor: '#9a7d0a', size: 14, radius: 7,  speed: 160, hp: 1, score: 15 },
    brute:  { color: '#7d3c98', darkColor: '#5b2c6f', size: 32, radius: 16, speed: 45,  hp: 6, score: 30 }
  },

  WAVE_CLEAR_DELAY: 2.2,
  PARTICLE_COUNT: 10,
  PARTICLE_SPEED: 130,
  PARTICLE_LIFE: 0.55,
};
