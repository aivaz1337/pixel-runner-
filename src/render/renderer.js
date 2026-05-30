import { CANVAS_WIDTH, CANVAS_HEIGHT, TILE_SIZE } from '../config/constants.js';

export class Renderer {
  constructor(canvas, loader) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.loader = loader;
    this.parallaxOffset = 0;

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
  }

  clear() {
    this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawBackground() {
    const bg = this.loader.sprites['background'];
    if (bg) this.ctx.drawImage(bg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawParallax(offset) {
    const mountains = this.loader.sprites['bg-mountains'];
    if (!mountains) return;

    const speed = 0.3;
    const mX = -(offset * speed) % CANVAS_WIDTH;
    this.ctx.drawImage(mountains, mX, 200, CANVAS_WIDTH, 200);
    this.ctx.drawImage(mountains, mX + CANVAS_WIDTH, 200, CANVAS_WIDTH, 200);
  }

  drawClouds(offset) {
    const cloud = this.loader.sprites['cloud'];
    if (!cloud) return;

    const speed = 0.1;
    const positions = [
      { x: 100, y: 40 },
      { x: 400, y: 60 },
      { x: 650, y: 30 },
    ];

    for (const p of positions) {
      const cx = ((p.x - offset * speed) % (CANVAS_WIDTH + 200) + CANVAS_WIDTH + 200) % (CANVAS_WIDTH + 200) - 100;
      this.ctx.drawImage(cloud, cx, p.y);
    }
  }

  drawPlatforms(platforms) {
    for (const plat of platforms) {
      const spriteName = plat.type === 'grass' ? 'platform-grass' : 'platform';
      const sprite = this.loader.sprites[spriteName];
      if (!sprite) continue;

      for (let tx = 0; tx < plat.w; tx += TILE_SIZE) {
        this.ctx.drawImage(sprite, plat.x + tx, plat.y, TILE_SIZE, plat.h);
      }
    }
  }

  drawPlayer(player) {
    const sprite = this.loader.sprites[player.getSpriteName()];
    if (!sprite) return;

    this.ctx.save();
    if (!player.facingRight) {
      this.ctx.translate(player.x + player.w / 2, 0);
      this.ctx.scale(-1, 1);
      this.ctx.drawImage(sprite, -player.w / 2, player.y, player.w, player.h);
    } else {
      this.ctx.drawImage(sprite, player.x, player.y, player.w, player.h);
    }
    this.ctx.restore();
  }

  drawItems(items) {
    for (const item of items) {
      if (item.collected && item.alpha <= 0) continue;
      const frameSprite = this.loader.sprites[`coin-spin-${item.spinFrame}`];
      if (!frameSprite) continue;

      this.ctx.save();
      this.ctx.globalAlpha = item.alpha;
      const bobY = item.y + item.getBobY();
      const drawX = item.x + item.w / 2 - (item.w * item.scale) / 2;
      const drawY = bobY + item.h / 2 - (item.h * item.scale) / 2;
      this.ctx.drawImage(frameSprite, drawX, drawY, item.w * item.scale, item.h * item.scale);
      this.ctx.restore();
    }
  }
}
