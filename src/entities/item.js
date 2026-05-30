export class Item {
  constructor(x, y, id) {
    this.x = x;
    this.y = y;
    this.w = 16;
    this.h = 16;
    this.id = id;
    this.collected = false;
    this.animTimer = 0;
    this.scale = 1;
    this.alpha = 1;
    this.bobOffset = Math.random() * Math.PI * 2;
    this.spinFrame = 0;
    this.spinTimer = 0;
    this.SPIN_FRAME_INTERVAL = 80;
  }

  update(dt) {
    this.animTimer += dt;
    this.spinTimer += dt;
    if (this.spinTimer > this.SPIN_FRAME_INTERVAL) {
      this.spinTimer = 0;
      this.spinFrame = (this.spinFrame + 1) % 6;
    }
    if (this.collected) {
      this.scale -= dt * 0.003;
      this.alpha -= dt * 0.005;
      if (this.scale < 0) this.scale = 0;
      if (this.alpha < 0) this.alpha = 0;
    }
  }

  getBobY() {
    return Math.sin(this.animTimer * 0.003 + this.bobOffset) * 3;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y + this.getBobY(),
      w: this.w * this.scale,
      h: this.h * this.scale,
    };
  }

  collect() {
    if (this.collected) return false;
    this.collected = true;
    return true;
  }
}
