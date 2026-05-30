import { GRAVITY, JUMP_FORCE, MOVE_SPEED, PLAYER_WIDTH, PLAYER_HEIGHT, CANVAS_WIDTH, ANIMATION_SPEED } from '../config/constants.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = PLAYER_WIDTH;
    this.h = PLAYER_HEIGHT;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.facingRight = true;
    this.animTimer = 0;
    this.currentAnim = 0;
    this.isJumping = false;
  }

  update(dt, input) {
    // Horizontal movement
    if (input.left) {
      this.vx = -MOVE_SPEED;
      this.facingRight = false;
    } else if (input.right) {
      this.vx = MOVE_SPEED;
      this.facingRight = true;
    } else {
      this.vx = 0;
    }

    // Jump
    if (input.jump && this.onGround) {
      this.vy = JUMP_FORCE;
      this.onGround = false;
      this.isJumping = true;
      return 'jump';
    }

    // Gravity
    this.vy += GRAVITY;
    if (this.vy > 15) this.vy = 15;

    // Apply velocity
    this.x += this.vx;
    this.y += this.vy;

    // Animation timer
    if (Math.abs(this.vx) > 0 && this.onGround) {
      this.animTimer += dt;
      if (this.animTimer > ANIMATION_SPEED) {
        this.animTimer = 0;
        this.currentAnim = this.currentAnim === 0 ? 1 : 0;
      }
    } else {
      this.animTimer = 0;
      this.currentAnim = 0;
    }

    return null;
  }

  getSpriteName() {
    if (!this.onGround) return 'player-jump';
    if (Math.abs(this.vx) > 0) {
      return this.currentAnim === 0 ? 'player-run-1' : 'player-run-2';
    }
    return 'player-idle';
  }

  getBounds() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  collidesWith(rect) {
    return this.x < rect.x + rect.w &&
           this.x + this.w > rect.x &&
           this.y < rect.y + rect.h &&
           this.y + this.h > rect.y;
  }

  resolvePlatformCollision(plat) {
    const pTop = this.y + this.h;
    const pBottom = this.y;
    const pLeft = this.x;
    const pRight = this.x + this.w;

    const overlapTop = (this.y + this.h) - plat.y;
    const overlapBottom = (plat.y + plat.h) - this.y;
    const overlapLeft = (this.x + this.w) - plat.x;
    const overlapRight = (plat.x + plat.w) - this.x;

    const minOverlap = Math.min(overlapTop, overlapBottom, overlapLeft, overlapRight);

    if (minOverlap === overlapTop && this.vy > 0) {
      this.y = plat.y - this.h;
      this.vy = 0;
      this.onGround = true;
      this.isJumping = false;
    } else if (minOverlap === overlapBottom && this.vy < 0) {
      this.y = plat.y + plat.h;
      this.vy = 0;
    } else if (minOverlap === overlapLeft) {
      this.x = plat.x - this.w;
    } else if (minOverlap === overlapRight) {
      this.x = plat.x + plat.w;
    }
  }
}
