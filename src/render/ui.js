import { CANVAS_WIDTH, CANVAS_HEIGHT, STATE } from '../config/constants.js';

export class UI {
  constructor(ctx) {
    this.ctx = ctx;
  }

  drawHUD(score) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Счёт: ${score}/10`, 16, 30);
    ctx.restore();
  }

  drawWin() {
    this._drawOverlay('ПОБЕДА!', 'Все монеты собраны!', '#4caf50', 'Нажми R для рестарта');
  }

  drawLose() {
    this._drawOverlay('ПОРАЖЕНИЕ', 'Вы упали!', '#e53935', 'Нажми R для рестарта');
  }

  drawMenu() {
    this._drawOverlay('PIXEL RUNNER', 'Собери все монеты!', '#e94560', 'Нажми ПРОБЕЛ чтобы начать');
  }

  _drawOverlay(title, subtitle, color, hint) {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = color;
    ctx.font = 'bold 48px monospace';
    ctx.fillText(title, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);

    ctx.fillStyle = '#ccc';
    ctx.font = '20px monospace';
    ctx.fillText(subtitle, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);

    ctx.fillStyle = '#aaa';
    ctx.font = '16px monospace';
    ctx.fillText(hint, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70);

    ctx.restore();
  }
}
