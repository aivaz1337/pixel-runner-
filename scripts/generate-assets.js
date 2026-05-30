const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const SPRITES_DIR = path.join(__dirname, '..', 'assets', 'sprites');
const SOUNDS_DIR = path.join(__dirname, '..', 'assets', 'sounds');

// ─── Minimal PNG encoder ────────────────────────────────────────────────
function crc32(buf) {
  let crc = -1;
  for (let n = 0; n < buf.length; n++) {
    crc ^= buf[n];
    for (let i = 0; i < 8; i++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ -1) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeB = Buffer.from(type, 'ascii');
  const crcData = Buffer.concat([typeB, data]);
  const crcV = Buffer.alloc(4);
  crcV.writeUInt32BE(crc32(crcData));
  return Buffer.concat([len, typeB, data, crcV]);
}

function createPNG(width, height, pixels) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 6;  // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  // Raw pixel data with filter byte per row
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter none
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = y * (1 + width * 4) + 1 + x * 4;
      raw[di] = pixels[si];
      raw[di + 1] = pixels[si + 1];
      raw[di + 2] = pixels[si + 2];
      raw[di + 3] = pixels[si + 3];
    }
  }

  const compressed = zlib.deflateSync(raw);
  const idat = pngChunk('IDAT', compressed);
  const ihdrChunk = pngChunk('IHDR', ihdr);
  const iend = pngChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([sig, ihdrChunk, idat, iend]);
}

function setPixel(pixels, x, y, w, h, r, g, b, a = 255) {
  if (x < 0 || x >= w || y < 0 || y >= h) return;
  const i = (y * w + x) * 4;
  pixels[i] = r;
  pixels[i + 1] = g;
  pixels[i + 2] = b;
  pixels[i + 3] = a;
}

function drawRect(pixels, x, y, w, h, cw, ch, r, g, b, a = 255) {
  for (let py = y; py < y + h && py < ch; py++)
    for (let px = x; px < x + w && px < cw; px++)
      setPixel(pixels, px, py, cw, ch, r, g, b, a);
}

function drawCircle(pixels, cx, cy, r, cw, ch, cr, cg, cb, a = 255) {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r)
        setPixel(pixels, x, y, cw, ch, cr, cg, cb, a);
}

function drawEllipse(pixels, cx, cy, rx, ry, cw, ch, cr, cg, cb, a = 255) {
  for (let y = cy - ry; y <= cy + ry; y++)
    for (let x = cx - rx; x <= cx + rx; x++)
      if ((x - cx) ** 2 / (rx * rx) + (y - cy) ** 2 / (ry * ry) <= 1)
        setPixel(pixels, x, y, cw, ch, cr, cg, cb, a);
}

function savePNG(name, w, h, pixels) {
  fs.writeFileSync(path.join(SPRITES_DIR, name), createPNG(w, h, pixels));
}

// ─── Player sprites (32x48) ──────────────────────────────────────────────
function playerRun1() {
  const w = 32, h = 48, p = new Uint8Array(w * h * 4);
  // Body (blue)
  drawRect(p, 8, 8, 16, 24, w, h, 50, 120, 220);
  // Head
  drawRect(p, 10, 2, 12, 8, w, h, 255, 200, 150);
  // Eyes
  setPixel(p, 13, 5, w, h, 0, 0, 0);
  setPixel(p, 18, 5, w, h, 0, 0, 0);
  // Legs - running pose 1
  drawRect(p, 8, 32, 6, 14, w, h, 30, 60, 120);
  drawRect(p, 18, 34, 6, 12, w, h, 30, 60, 120);
  // Arms
  drawRect(p, 4, 12, 4, 10, w, h, 255, 200, 150);
  drawRect(p, 24, 12, 4, 10, w, h, 255, 200, 150);
  // Shoes
  drawRect(p, 7, 44, 8, 4, w, h, 80, 40, 20);
  drawRect(p, 17, 44, 8, 4, w, h, 80, 40, 20);
  return p;
}

function playerRun2() {
  const w = 32, h = 48, p = new Uint8Array(w * h * 4);
  drawRect(p, 8, 8, 16, 24, w, h, 50, 120, 220);
  drawRect(p, 10, 2, 12, 8, w, h, 255, 200, 150);
  setPixel(p, 13, 5, w, h, 0, 0, 0);
  setPixel(p, 18, 5, w, h, 0, 0, 0);
  // Legs - running pose 2 (different spread)
  drawRect(p, 6, 34, 6, 12, w, h, 30, 60, 120);
  drawRect(p, 20, 32, 6, 14, w, h, 30, 60, 120);
  // Arms
  drawRect(p, 4, 14, 4, 10, w, h, 255, 200, 150);
  drawRect(p, 24, 10, 4, 10, w, h, 255, 200, 150);
  // Shoes
  drawRect(p, 5, 44, 8, 4, w, h, 80, 40, 20);
  drawRect(p, 19, 44, 8, 4, w, h, 80, 40, 20);
  return p;
}

function playerJump() {
  const w = 32, h = 48, p = new Uint8Array(w * h * 4);
  drawRect(p, 8, 8, 16, 24, w, h, 50, 120, 220);
  drawRect(p, 10, 2, 12, 8, w, h, 255, 200, 150);
  setPixel(p, 13, 5, w, h, 0, 0, 0);
  setPixel(p, 18, 5, w, h, 0, 0, 0);
  // Arms up
  drawRect(p, 3, 8, 5, 8, w, h, 255, 200, 150);
  drawRect(p, 24, 8, 5, 8, w, h, 255, 200, 150);
  // Legs tucked
  drawRect(p, 8, 34, 6, 6, w, h, 30, 60, 120);
  drawRect(p, 18, 34, 6, 6, w, h, 30, 60, 120);
  drawRect(p, 7, 40, 8, 4, w, h, 80, 40, 20);
  drawRect(p, 17, 40, 8, 4, w, h, 80, 40, 20);
  return p;
}

function playerIdle() {
  const w = 32, h = 48, p = new Uint8Array(w * h * 4);
  drawRect(p, 8, 8, 16, 24, w, h, 50, 120, 220);
  drawRect(p, 10, 2, 12, 8, w, h, 255, 200, 150);
  setPixel(p, 13, 5, w, h, 0, 0, 0);
  setPixel(p, 18, 5, w, h, 0, 0, 0);
  drawRect(p, 8, 32, 6, 14, w, h, 30, 60, 120);
  drawRect(p, 18, 32, 6, 14, w, h, 30, 60, 120);
  drawRect(p, 4, 12, 4, 10, w, h, 255, 200, 150);
  drawRect(p, 24, 12, 4, 10, w, h, 255, 200, 150);
  drawRect(p, 7, 44, 8, 4, w, h, 80, 40, 20);
  drawRect(p, 17, 44, 8, 4, w, h, 80, 40, 20);
  return p;
}

// ─── Platform sprites (32x32) ────────────────────────────────────────────
function platformDirt() {
  const w = 32, h = 32, p = new Uint8Array(w * h * 4);
  drawRect(p, 0, 0, 32, 32, w, h, 140, 90, 50);
  // Texture dots
  for (let i = 0; i < 12; i++) {
    const dx = (i * 7 + 3) % 32, dy = (i * 11 + 5) % 32;
    setPixel(p, dx, dy, w, h, 120, 75, 35);
  }
  return p;
}

function platformGrass() {
  const w = 32, h = 32, p = new Uint8Array(w * h * 4);
  drawRect(p, 0, 4, 32, 28, w, h, 140, 90, 50);
  drawRect(p, 0, 0, 32, 6, w, h, 60, 180, 60);
  // Grass tufts
  for (let x = 0; x < 32; x += 4) {
    setPixel(p, x + 1, 2, w, h, 40, 150, 40);
    setPixel(p, x + 2, 1, w, h, 50, 160, 50);
  }
  for (let i = 0; i < 8; i++) {
    const dx = (i * 9 + 2) % 32, dy = 8 + (i * 13) % 20;
    setPixel(p, dx, dy, w, h, 120, 75, 35);
  }
  return p;
}

// ─── Items (16x16) ──────────────────────────────────────────────────────
// Coin spinning frames (rotation around Y axis)
function coinSpinFrame(rx, ry, hx, hy, hx2, hy2) {
  const w = 16, h = 16, p = new Uint8Array(w * h * 4);
  drawEllipse(p, 8, 8, rx, ry, w, h, 255, 215, 0);
  if (rx > 2) drawEllipse(p, 8, 8, rx - 2, ry - 2, w, h, 255, 200, 0);
  if (hx >= 0) setPixel(p, hx, hy, w, h, 255, 240, 100);
  if (hx2 >= 0) setPixel(p, hx2, hy2, w, h, 255, 240, 100);
  return p;
}

function coinSpin0() { return coinSpinFrame(7, 7, 8, 5, 8, 6); }   // front
function coinSpin1() { return coinSpinFrame(5, 7, 10, 5, 10, 6); } // 3/4 view
function coinSpin2() { return coinSpinFrame(3, 7, 10, 5, -1, -1); } // half view
function coinSpin3() { return coinSpinFrame(1, 7, 8, 5, -1, -1); }  // edge (hourglass)
function coinSpin4() { return coinSpinFrame(3, 7, 6, 5, -1, -1); }  // half view
function coinSpin5() { return coinSpinFrame(5, 7, 6, 5, 6, 6); }   // 3/4 view

function gem() {
  const w = 16, h = 16, p = new Uint8Array(w * h * 4);
  // Diamond shape
  for (let y = 2; y < 14; y++) {
    const halfW = Math.abs(7 - y) * 0.7 | 0;
    for (let x = 8 - halfW; x <= 8 + halfW; x++)
      setPixel(p, x, y, w, h, 0, 180, 255);
  }
  // Highlight
  setPixel(p, 8, 4, w, h, 150, 230, 255);
  setPixel(p, 8, 3, w, h, 200, 240, 255);
  return p;
}

// ─── Background (800x600) ───────────────────────────────────────────────
function background() {
  const w = 800, h = 600, p = new Uint8Array(w * h * 4);
  // Sky gradient
  for (let y = 0; y < h; y++) {
    const t = y / h;
    const r = 100 + t * 50 | 0;
    const g = 150 + t * 30 | 0;
    const b = 255 - t * 30 | 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] = 255;
    }
  }
  // Ground
  drawRect(p, 0, 500, w, 100, w, h, 100, 70, 40);
  // Ground grass
  drawRect(p, 0, 496, w, 6, w, h, 50, 160, 50);
  return p;
}

function bgMountains() {
  const w = 800, h = 200, p = new Uint8Array(w * h * 4);
  drawRect(p, 0, 0, w, h, w, h, 0, 0, 0, 0); // transparent initially

  for (let m = 0; m < 3; m++) {
    const baseY = 100 + m * 30;
    const peakX = 100 + m * 250;
    const peakH = 60 - m * 10;
    const color = [70 + m * 20, 100 + m * 15, 140 + m * 20];

    for (let x = 0; x < w; x++) {
      const dist = Math.abs(x - peakX) / 250;
      const mtnY = baseY - peakH * Math.max(0, 1 - dist * 1.5);
      for (let y = mtnY | 0; y < baseY + 50; y++) {
        if (y >= 0 && y < h)
          setPixel(p, x, y, w, h, color[0], color[1], color[2]);
      }
    }
  }
  return p;
}

function cloud() {
  const w = 64, h = 32, p = new Uint8Array(w * h * 4);
  drawRect(p, 0, 0, w, h, w, h, 0, 0, 0, 0);
  drawCircle(p, 20, 18, 8, w, h, 255, 255, 255);
  drawCircle(p, 32, 16, 10, w, h, 255, 255, 255);
  drawCircle(p, 44, 18, 8, w, h, 255, 255, 255);
  drawCircle(p, 26, 12, 7, w, h, 240, 240, 255);
  drawCircle(p, 38, 12, 7, w, h, 240, 240, 255);
  return p;
}

// ─── WAV generator ──────────────────────────────────────────────────────
function createWAV(samples, sampleRate = 44100) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * bitsPerSample / 8;
  const blockAlign = numChannels * bitsPerSample / 8;
  const dataSize = samples.length * blockAlign;
  const buf = Buffer.alloc(44 + dataSize);

  // RIFF header
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);

  // fmt chunk
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(byteRate, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(bitsPerSample, 34);

  // data chunk
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-32768, Math.min(32767, samples[i] * 32767));
    buf.writeInt16LE(s | 0, 44 + i * 2);
  }
  return buf;
}

function soundJump() {
  const sr = 44100, len = sr * 0.15;
  const samples = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const freq = 400 + 600 * (t / 0.15);
    const env = 1 - t / 0.15;
    samples[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.5;
  }
  return createWAV(samples);
}

function soundCollect() {
  const sr = 44100, len = sr * 0.2;
  const samples = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const freq = 800 + 1200 * (t / 0.2);
    const env = 1 - t / 0.2;
    samples[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.4;
  }
  return createWAV(samples);
}

function soundWin() {
  const sr = 44100, len = sr * 0.8;
  const samples = new Float32Array(len);
  const notes = [523, 659, 784, 1047];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const noteIdx = Math.min((t / 0.8 * 4) | 0, 3);
    const freq = notes[noteIdx];
    const env = Math.max(0, 1 - t / 0.8);
    samples[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.4;
  }
  return createWAV(samples);
}

function soundLose() {
  const sr = 44100, len = sr * 0.6;
  const samples = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const freq = 300 - 150 * (t / 0.6);
    const env = 1 - t / 0.6;
    samples[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.4;
  }
  return createWAV(samples);
}

// ─── Generate all assets ────────────────────────────────────────────────
console.log('Generating sprites...');
savePNG('player-run-1.png', 32, 48, playerRun1());
savePNG('player-run-2.png', 32, 48, playerRun2());
savePNG('player-jump.png', 32, 48, playerJump());
savePNG('player-idle.png', 32, 48, playerIdle());
savePNG('platform.png', 32, 32, platformDirt());
savePNG('platform-grass.png', 32, 32, platformGrass());
savePNG('coin-spin-0.png', 16, 16, coinSpin0());
savePNG('coin-spin-1.png', 16, 16, coinSpin1());
savePNG('coin-spin-2.png', 16, 16, coinSpin2());
savePNG('coin-spin-3.png', 16, 16, coinSpin3());
savePNG('coin-spin-4.png', 16, 16, coinSpin4());
savePNG('coin-spin-5.png', 16, 16, coinSpin5());
savePNG('item-gem.png', 16, 16, gem());
savePNG('background.png', 800, 600, background());
savePNG('bg-mountains.png', 800, 200, bgMountains());
savePNG('cloud.png', 64, 32, cloud());
console.log('  16 sprites created');

console.log('Generating sounds...');
fs.writeFileSync(path.join(SOUNDS_DIR, 'jump.wav'), soundJump());
fs.writeFileSync(path.join(SOUNDS_DIR, 'collect.wav'), soundCollect());
fs.writeFileSync(path.join(SOUNDS_DIR, 'win.wav'), soundWin());
fs.writeFileSync(path.join(SOUNDS_DIR, 'lose.wav'), soundLose());
console.log('  4 sounds created');

console.log('All assets generated successfully!');
