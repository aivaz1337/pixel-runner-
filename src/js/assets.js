/**
 * Модуль загрузки ассетов игры "Pixel Runner".
 * Загружает спрайты, звуки и фоны, возвращая Promise.
 * Все пути относительные — от корня проекта (index.html).
 */

// ─── Список ассетов ─────────────────────────────────────────────────────

/** Спрайты персонажей и объектов (путь: assets/sprites/) */
const SPRITE_LIST = [
  { key: 'player_idle',    path: 'assets/sprites/player_idle.png' },
  { key: 'player_run1',    path: 'assets/sprites/player_run1.png' },
  { key: 'player_run2',    path: 'assets/sprites/player_run2.png' },
  { key: 'player_jump',    path: 'assets/sprites/player_jump.png' },
  { key: 'platform_wood',  path: 'assets/sprites/platform_wood.png' },
  { key: 'coin_gold',      path: 'assets/sprites/coin_gold.png' },
  { key: 'enemy_bat',      path: 'assets/sprites/enemy_bat.png' },
];

/** Звуковые эффекты (путь: assets/sounds/) */
const SOUND_LIST = [
  { key: 'jump',         path: 'assets/sounds/jump.mp3' },
  { key: 'collect_coin', path: 'assets/sounds/collect_coin.mp3' },
  { key: 'game_over',    path: 'assets/sounds/game_over.mp3' },
];

/** Фоновые изображения (путь: assets/backgrounds/) */
const BG_LIST = [
  { key: 'bg_forest', path: 'assets/backgrounds/bg_forest.png' },
];

// ─── Загрузчики ─────────────────────────────────────────────────────────

/**
 * Загружает одно изображение через new Image().
 * @param {string} key    Ключ, под которым сохранится изображение.
 * @param {string} src    Путь к файлу изображения.
 * @param {Object} store  Объект-хранилище (в него запишется результат).
 * @returns {Promise<void>}
 */
function loadImage(key, src, store) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      store[key] = img;
      console.log(`[assets] OK: ${key} (${src})`);
      resolve();
    };
    img.onerror = () => {
      console.warn(`[assets] ERROR: не удалось загрузить ${src}`);
      // Создаём заглушку-канвас, чтобы игра не упала
      const fallback = document.createElement('canvas');
      fallback.width = 32;
      fallback.height = 32;
      store[key] = fallback;
      resolve();
    };
    img.src = src;
  });
}

/**
 * Загружает один звуковой файл через new Audio().
 * @param {string} key    Ключ для сохранения.
 * @param {string} src    Путь к mp3-файлу.
 * @param {Object} store  Объект-хранилище.
 * @returns {Promise<void>}
 */
function loadSound(key, src, store) {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.oncanplaythrough = () => {
      store[key] = audio;
      console.log(`[assets] OK: ${key} (${src})`);
      resolve();
    };
    audio.onerror = () => {
      console.warn(`[assets] ERROR: не удалось загрузить ${src}`);
      store[key] = null;
      resolve();
    };
    audio.src = src;
  });
}

/**
 * Загружает все спрайты из SPRITE_LIST.
 * @param {Object} store  Хранилище для спрайтов.
 * @returns {Promise<void[]>}
 */
function loadSprites(store) {
  return Promise.all(
    SPRITE_LIST.map(({ key, path }) => loadImage(key, path, store))
  );
}

/**
 * Загружает все звуки из SOUND_LIST.
 * @param {Object} store  Хранилище для звуков.
 * @returns {Promise<void[]>}
 */
function loadSounds(store) {
  return Promise.all(
    SOUND_LIST.map(({ key, path }) => loadSound(key, path, store))
  );
}

/**
 * Загружает все фоны из BG_LIST.
 * @param {Object} store  Хранилище для фонов.
 * @returns {Promise<void[]>}
 */
function loadBackgrounds(store) {
  return Promise.all(
    BG_LIST.map(({ key, path }) => loadImage(key, path, store))
  );
}

// ─── Основная функция ───────────────────────────────────────────────────

/**
 * loadAssets() — загружает все ассеты игры (спрайты, звуки, фоны).
 *
 * Возвращает Promise<{ sprites: Object, sounds: Object, backgrounds: Object }>.
 * Каждый объект хранит ассеты по ключам (см. списки выше).
 * При ошибке загрузки отдельного файла создаётся заглушка
 * (пустой canvas для изображений, null для звуков) — Promise всегда resolve.
 *
 * Пример использования:
 *   const { sprites, sounds, backgrounds } = await loadAssets();
 *   ctx.drawImage(sprites.player_idle, 0, 0);
 *   sounds.jump.play();
 */
export function loadAssets() {
  const sprites = {};
  const sounds = {};
  const backgrounds = {};

  console.log('[assets] Начинаю загрузку...');

  return Promise.all([
    loadSprites(sprites),
    loadSounds(sounds),
    loadBackgrounds(backgrounds),
  ]).then(() => {
    console.log('[assets] Загрузка завершена.');
    return { sprites, sounds, backgrounds };
  });
}
