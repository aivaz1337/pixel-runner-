import { CANVAS_WIDTH, CANVAS_HEIGHT, STATE, LEVELS, ITEMS, TOTAL_ITEMS } from '../config/constants.js';
import { Loader } from './loader.js';
import { Input } from './input.js';
import { Player } from '../entities/player.js';
import { Platform } from '../entities/platform.js';
import { Item } from '../entities/item.js';
import { Renderer } from '../render/renderer.js';
import { UI } from '../render/ui.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.loader = new Loader();
    this.input = new Input();
    this.renderer = null;
    this.ui = null;
    this.state = STATE.MENU;
    this.player = null;
    this.platforms = [];
    this.items = [];
    this.score = 0;
    this.lastTime = 0;
    this.cameraX = 0;
  }

  async init() {
    this.renderer = new Renderer(this.canvas, this.loader);
    this.ui = new UI(this.renderer.ctx);
    this.input.init();

    await this.loader.loadAll();

    this._reset();

    window.addEventListener('keydown', e => {
      if (e.code === 'Space' && this.state === STATE.MENU) {
        this.state = STATE.PLAYING;
      }
      if (e.code === 'KeyR' && (this.state === STATE.WIN || this.state === STATE.LOSE)) {
        this.state = STATE.MENU;
        this._reset();
      }
    });

    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  _reset() {
    this.player = new Player(50, 300);
    this.platforms = LEVELS.map(p => new Platform(p.x, p.y, p.w, p.h, p.type));
    this.items = ITEMS.map((item, i) => new Item(item.x, item.y, i));
    this.score = 0;
    this.cameraX = 0;
  }

  _update(dt) {
    if (this.state !== STATE.PLAYING) return;

    // Player update
    const action = this.player.update(dt, this.input);
    if (action === 'jump') {
      this.loader.playSound('jump');
    }

    // Platform collision
    this.player.onGround = false;
    for (const plat of this.platforms) {
      if (this.player.collidesWith(plat.getBounds())) {
        this.player.resolvePlatformCollision(plat);
      }
    }

    // Item collision
    for (const item of this.items) {
      item.update(dt);
      if (!item.collected && this.player.collidesWith(item.getBounds())) {
        if (item.collect()) {
          this.score++;
          this.loader.playSound('collect');
        }
      }
    }

    // Camera follow player
    const targetCam = this.player.x - CANVAS_WIDTH * 0.3;
    this.cameraX += (targetCam - this.cameraX) * 0.1;
    if (this.cameraX < 0) this.cameraX = 0;

    // Win condition
    if (this.score >= TOTAL_ITEMS) {
      this.state = STATE.WIN;
      this.loader.playSound('win');
    }

    // Lose condition (fall off screen)
    if (this.player.y > CANVAS_HEIGHT + 100) {
      this.state = STATE.LOSE;
      this.loader.playSound('lose');
    }
  }

  _render() {
    this.renderer.clear();
    this.renderer.drawBackground();
    this.renderer.drawParallax(this.cameraX);
    this.renderer.drawClouds(this.cameraX);

    this.renderer.ctx.save();
    this.renderer.ctx.translate(-this.cameraX, 0);

    this.renderer.drawPlatforms(this.platforms);
    this.renderer.drawItems(this.items);
    this.renderer.drawPlayer(this.player);

    this.renderer.ctx.restore();

    this.ui.drawHUD(this.score);

    if (this.state === STATE.WIN) this.ui.drawWin();
    else if (this.state === STATE.LOSE) this.ui.drawLose();
    else if (this.state === STATE.MENU) this.ui.drawMenu();
  }

  _loop = (time) => {
    const dt = time - this.lastTime;
    this.lastTime = time;

    this._update(dt);
    this._render();

    requestAnimationFrame(this._loop);
  };
}

const game = new Game();
game.init();
