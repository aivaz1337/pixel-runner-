export class Loader {
  constructor() {
    this.sprites = {};
    this.sounds = {};
  }

  loadAll() {
    return Promise.all([
      this.loadSprites(),
      this.loadSounds(),
    ]);
  }

  loadSprites() {
    const spriteList = [
      'player-run-1', 'player-run-2', 'player-jump', 'player-idle',
      'platform', 'platform-grass',
      'coin-spin-0', 'coin-spin-1', 'coin-spin-2', 'coin-spin-3', 'coin-spin-4', 'coin-spin-5', 'item-gem',
      'background', 'bg-mountains', 'cloud',
    ];

    return Promise.all(spriteList.map(name =>
      this.loadImage(name, `assets/sprites/${name}.png`)
    ));
  }

  loadImage(name, src) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        this.sprites[name] = img;
        resolve();
      };
      img.onerror = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        this.sprites[name] = canvas;
        resolve();
      };
      img.src = src;
    });
  }

  loadSounds() {
    const soundList = ['jump', 'collect', 'win', 'lose'];

    return Promise.all(soundList.map(name =>
      this.loadAudio(name, `assets/sounds/${name}.wav`)
    ));
  }

  loadAudio(name, src) {
    return new Promise(resolve => {
      const audio = new Audio();
      audio.oncanplaythrough = () => {
        this.sounds[name] = audio;
        resolve();
      };
      audio.onerror = () => {
        resolve();
      };
      audio.src = src;
    });
  }

  playSound(name) {
    if (this.sounds[name]) {
      const s = this.sounds[name].cloneNode();
      s.volume = 0.3;
      s.play().catch(() => {});
    }
  }
}
