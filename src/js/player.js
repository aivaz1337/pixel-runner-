/**
 * Класс Player — управление персонажем, анимация бега и прыжка.
 * Анимация бега: два кадра player_run1 / player_run2, смена каждые 100 мс.
 * Прыжок: смещение на 100 px вверх, длительность 500 мс, спрайт player_jump.png.
 * Размер игрока: 50x50 px.
 */

export class Player {
  /**
   * @param {Object} options
   * @param {number} options.x          Начальная позиция X
   * @param {number} options.y          Начальная позиция Y
   * @param {HTMLImageElement} options.runSprite1  Кадр бега 1 (player_run1.png)
   * @param {HTMLImageElement} options.runSprite2  Кадр бега 2 (player_run2.png)
   * @param {HTMLImageElement} options.jumpSprite   Спрайт прыжка (player_jump.png)
   */
  constructor({ x = 0, y = 0, runSprite1, runSprite2, jumpSprite } = {}) {
    this.x = x;
    this.y = y;
    this.width = 50;
    this.height = 50;
    this.speed = 4;

    /** Индекс текущего кадра анимации (0 или 1) */
    this.frameIndex = 0;

    /** Массив спрайтов для анимации бега */
    this.animationFrames = [runSprite1, runSprite2];

    /** Спрайт прыжка */
    this.jumpSprite = jumpSprite;

    /** Время последнего переключения кадра (мс) */
    this._lastFrameTime = 0;

    /** Интервал смены кадров (100 мс) */
    this._frameInterval = 100;

    /** Флаг движения */
    this._isMoving = false;

    /** Флаг прыжка */
    this.isJumping = false;

    /** Y-позиция до начала прыжка (для возврата) */
    this._originalY = 0;

    /** Время начала прыжка (мс) */
    this._jumpStartTime = 0;
  }

  /**
   * update() — вызывается каждый кадр из игрового цикла.
   * При прыжке отслеживает таймаут 500 мс и возвращает игрока на исходную Y.
   *
   * @param {number} currentTime  Текущее время в мс
   */
  update(currentTime) {
    if (this.isJumping) {
      if (currentTime - this._jumpStartTime >= 500) {
        this.y = this._originalY;
        this.isJumping = false;
      }
    }
  }

  /**
   * animateRun() — обновляет frameIndex каждые 100 мс,
   * циклически переключаясь между run1 и run2.
   * Во время прыжка анимация бега не обновляется.
   *
   * @param {number} currentTime  Текущее время в мс (из performance.now() или Date.now())
   */
  animateRun(currentTime) {
    if (!this._isMoving || this.isJumping) return;

    if (currentTime - this._lastFrameTime >= this._frameInterval) {
      this.frameIndex = (this.frameIndex + 1) % this.animationFrames.length;
      this._lastFrameTime = currentTime;
    }
  }

  /**
   * moveLeft() — сдвигает игрока влево и запускает анимацию бега.
   * Работает и во время прыжка (движение по X), но анимация бега не включается.
   *
   * @param {number} currentTime  Время для animateRun
   */
  moveLeft(currentTime) {
    this.x -= this.speed;
    this._isMoving = true;
    this.animateRun(currentTime);
  }

  /**
   * moveRight() — сдвигает игрока вправо и запускает анимацию бега.
   * Работает и во время прыжка (движение по X), но анимация бега не включается.
   *
   * @param {number} currentTime  Время для animateRun
   */
  moveRight(currentTime) {
    this.x += this.speed;
    this._isMoving = true;
    this.animateRun(currentTime);
  }

  /**
   * jump() — выполняет прыжок на 100 px вверх.
   * Останавливает анимацию бега на время прыжка.
   * Учитывает границы Canvas (y не становится < 0).
   * После 500 мс update() возвращает игрока на исходную позицию.
   *
   * @param {number} currentTime  Текущее время в мс
   */
  jump(currentTime) {
    if (this.isJumping) return;

    this.isJumping = true;
    this._originalY = this.y;
    this._jumpStartTime = currentTime;

    // Прыжок вверх на 100px, но не выше верхней границы Canvas
    this.y = Math.max(0, this.y - 100);

    // Остановка анимации бега во время прыжка
    this.stop();
  }

  /**
   * stop() — останавливает анимацию (сбрасывает флаг движения).
   * Вызывается, когда игрок не нажимает клавиши движения.
   */
  stop() {
    this._isMoving = false;
  }

  /**
   * getCurrentSprite() — возвращает HTMLImageElement текущего кадра.
   * Во время прыжка возвращает спрайт прыжка, иначе — кадр бега.
   *
   * @returns {HTMLImageElement|undefined}
   */
  getCurrentSprite() {
    if (this.isJumping) {
      return this.jumpSprite;
    }
    return this.animationFrames[this.frameIndex];
  }

  /**
   * draw(ctx) — отрисовывает игрока на переданном контексте Canvas.
   * Если спрайт не загружен, рисует прямоугольник-заглушку.
   *
   * @param {CanvasRenderingContext2D} ctx
   */
  draw(ctx) {
    const sprite = this.getCurrentSprite();

    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, this.x, this.y, this.width, this.height);
    } else {
      // Заглушка: синий прямоугольник, если спрайт не загружен
      ctx.fillStyle = this.isJumping ? '#e94560' : '#3178c6';
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.strokeStyle = '#1a1a2e';
      ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
  }
}
