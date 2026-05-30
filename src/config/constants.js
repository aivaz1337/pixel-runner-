export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 400;
export const GRAVITY = 0.6;
export const JUMP_FORCE = -11;
export const MOVE_SPEED = 4;
export const PLAYER_WIDTH = 32;
export const PLAYER_HEIGHT = 48;
export const TILE_SIZE = 32;
export const TOTAL_ITEMS = 10;
export const ANIMATION_SPEED = 120;

export const STATE = {
  MENU: 'menu',
  PLAYING: 'playing',
  WIN: 'win',
  LOSE: 'lose',
};

export const LEVELS = [
  // Ground platforms
  { x: 0, y: 368, w: 800, h: 32, type: 'grass' },
  { x: 0, y: 336, w: 800, h: 32, type: 'dirt' },

  // Floating platforms row 1
  { x: 100, y: 270, w: 128, h: 32, type: 'grass' },
  { x: 350, y: 250, w: 128, h: 32, type: 'grass' },
  { x: 600, y: 260, w: 128, h: 32, type: 'grass' },

  // Row 2
  { x: 50, y: 180, w: 96, h: 32, type: 'grass' },
  { x: 270, y: 160, w: 96, h: 32, type: 'grass' },
  { x: 500, y: 170, w: 128, h: 32, type: 'grass' },
  { x: 700, y: 180, w: 96, h: 32, type: 'grass' },

  // Row 3
  { x: 160, y: 90, w: 96, h: 32, type: 'grass' },
  { x: 420, y: 80, w: 96, h: 32, type: 'grass' },
  { x: 620, y: 90, w: 96, h: 32, type: 'grass' },
];

export const ITEMS = [
  { x: 120, y: 250 },
  { x: 180, y: 250 },
  { x: 380, y: 230 },
  { x: 430, y: 230 },
  { x: 630, y: 240 },
  { x: 90, y: 160 },
  { x: 310, y: 140 },
  { x: 540, y: 150 },
  { x: 730, y: 160 },
  { x: 450, y: 60 },
];
