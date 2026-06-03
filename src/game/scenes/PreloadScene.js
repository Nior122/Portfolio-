import Phaser from 'phaser';
import { EventBus } from '../utils/EventBus';

/**
 * PreloadScene — generates all game textures programmatically.
 *
 * Why create() not preload():
 *   generateTexture() needs the renderer. Phaser's load events never fire
 *   when there are no real file loads, so the old approach was stuck at 0%.
 *   Fix: build a task queue in create(), drain 3 tasks/frame in update(),
 *   and manually drive the progress bar.
 */
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  /* ── Step 1: Draw loading UI only — no file loads ─────────── */
  preload() {
    const { width, height } = this.scale;
    const cx = width / 2, cy = height / 2;

    // Dark background
    this.add.rectangle(cx, cy, width, height, 0x0a0a1a);

    // Title
    this.add.text(cx, cy - 60, 'JOSEPH CHINECHEREM', {
      fontSize: '14px', fontFamily: 'Courier New',
      color: '#00f5ff', letterSpacing: 4,
    }).setOrigin(0.5);

    this.add.text(cx, cy - 36, 'CITY PORTFOLIO', {
      fontSize: '9px', fontFamily: 'Courier New',
      color: '#ffffff', alpha: 0.5, letterSpacing: 6,
    }).setOrigin(0.5);

    // Progress bar track
    this.add.rectangle(cx, cy, 280, 6, 0x1a1a3a).setStrokeStyle(1, 0x003366);

    // Progress bar fill — left-aligned, starts at 0 width
    this.progressBar = this.add.rectangle(
      cx - 139, cy, 0, 4, 0x00f5ff
    ).setOrigin(0, 0.5);

    this.statusText = this.add.text(cx, cy + 18, 'INITIALIZING...', {
      fontSize: '9px', fontFamily: 'Courier New',
      color: '#00f5ff', alpha: 0.7,
    }).setOrigin(0.5);

    this.percentText = this.add.text(cx, cy + 32, '0%', {
      fontSize: '9px', fontFamily: 'Courier New',
      color: '#ffffff', alpha: 0.4,
    }).setOrigin(0.5);
  }

  /* ── Step 2: Build task queue, start draining ─────────────── */
  create() {
    this.textureTasks = [];
    this.taskIndex    = 0;
    this.isGenerating = true;

    this.registerTextureTasks();
    this.totalTasks = this.textureTasks.length;
  }

  /* ── Step 3: Drain 3 tasks/frame, update bar each frame ───── */
  update() {
    if (!this.isGenerating) return;

    const TASKS_PER_FRAME = 3;
    for (let i = 0; i < TASKS_PER_FRAME; i++) {
      if (this.taskIndex >= this.totalTasks) {
        this.isGenerating = false;
        this.onAllTexturesReady();
        return;
      }
      try {
        this.textureTasks[this.taskIndex]();
      } catch (err) {
        console.warn('[PreloadScene] Texture task', this.taskIndex, 'failed:', err);
      }
      this.taskIndex++;
    }

    const progress = this.taskIndex / this.totalTasks;
    this.progressBar.width = Math.floor(progress * 278);
    this.percentText.setText(Math.floor(progress * 100) + '%');
  }

  /* ── Step 4: 100% → fade → MainScene ─────────────────────── */
  onAllTexturesReady() {
    this.progressBar.width = 278;
    this.percentText.setText('100%');
    this.statusText.setText('CITY READY');

    this.time.delayedCall(600, () => {
      this.cameras.main.fade(400, 0, 0, 0);
      this.time.delayedCall(450, () => {
        this.scene.start('MainScene');
      });
    });
  }

  /* ── Texture factory ──────────────────────────────────────── */
  makeTexture(key, w, h, drawFn) {
    if (this.textures.exists(key)) return; // hot-reload safety
    const gfx = this.make.graphics({ x: 0, y: 0, add: false });
    try {
      drawFn(gfx);
      gfx.generateTexture(key, w, h);
    } catch (err) {
      console.warn('[PreloadScene] generateTexture failed:', key, err);
    } finally {
      gfx.destroy();
    }
  }

  /* ── Task registry — one push per texture ─────────────────── */
  registerTextureTasks() {
    const t = this.textureTasks;

    // ── GROUND TILES ──────────────────────────────────────────
    t.push(() => {
      this.statusText.setText('BUILDING TERRAIN...');
      this.makeTexture('tile-grass', 32, 32, (g) => {
        g.fillStyle(0x4a7c2f); g.fillRect(0, 0, 32, 32);
        g.fillStyle(0x3d6828);
        [[5,8],[12,18],[22,5],[28,25],[8,28]].forEach(([x,y]) => g.fillCircle(x, y, 1.5));
        g.fillStyle(0x8a9a2f); g.fillCircle(15, 15, 1);
      });
    });

    t.push(() => {
      this.makeTexture('tile-road-base', 32, 32, (g) => {
        g.fillStyle(0x5a5a6a); g.fillRect(0, 0, 32, 32);
      });
    });

    t.push(() => {
      this.makeTexture('tile-forest-floor', 32, 32, (g) => {
        g.fillStyle(0x2d5a1b); g.fillRect(0, 0, 32, 32);
        g.fillStyle(0x1e3d12);
        [[8,8],[24,20],[16,26]].forEach(([x,y]) => g.fillCircle(x, y, 2.5));
      });
    });

    t.push(() => {
      this.makeTexture('tile-sand', 32, 32, (g) => {
        g.fillStyle(0xd4aa70); g.fillRect(0, 0, 32, 32);
        g.fillStyle(0xe0bb88);
        [[6,6],[20,14],[12,26]].forEach(([x,y]) => g.fillCircle(x, y, 2));
      });
    });

    t.push(() => {
      this.makeTexture('tile-water', 32, 32, (g) => {
        g.fillStyle(0x1a6fa8); g.fillRect(0, 0, 32, 32);
        g.fillStyle(0x2080c0);
        g.fillRect(0, 8, 32, 3); g.fillRect(0, 22, 32, 2);
      });
    });

    t.push(() => {
      this.makeTexture('tile-dirt', 32, 32, (g) => {
        g.fillStyle(0x8b6914); g.fillRect(0, 0, 32, 32);
        g.fillStyle(0x7a5c10); g.fillCircle(10, 10, 3); g.fillCircle(22, 22, 2);
      });
    });

    // ── BUILDINGS ─────────────────────────────────────────────
    t.push(() => {
      this.statusText.setText('CONSTRUCTING BUILDINGS...');
      this.makeTexture('building-glass-tower', 52, 100, (g) => {
        g.fillStyle(0xe8f0f8); g.fillRect(0, 0, 52, 100);
        g.fillStyle(0xc8ddf0); g.fillRect(2, 0, 22, 100); g.fillRect(28, 0, 22, 100);
        g.lineStyle(1, 0xb0c8e0, 0.8);
        for (let y = 10; y < 100; y += 10) g.lineBetween(0, y, 52, y);
        g.lineStyle(1, 0xd8e8f4, 1); g.lineBetween(25, 0, 25, 100);
        g.fillStyle(0xc0ccd8); g.fillRect(0, 0, 52, 8);
        g.fillStyle(0xa8b8c8); g.fillRect(6, 0, 40, 5);
        g.lineStyle(1, 0x90a8bc, 1); g.strokeRect(0, 0, 52, 100);
      });
    });

    t.push(() => {
      this.makeTexture('building-curved-tower', 48, 90, (g) => {
        g.fillStyle(0xf0e8d8); g.fillRoundedRect(0, 0, 48, 90, 6);
        g.fillStyle(0xd4c8a8); g.fillRoundedRect(4, 25, 40, 40, 3);
        g.fillStyle(0xa89878, 0.6);
        for (let row = 0; row < 8; row++)
          for (let col = 0; col < 3; col++)
            g.fillRect(6 + col * 14, 8 + row * 10, 10, 7);
        g.lineStyle(2, 0xc8b898, 1); g.lineBetween(24, 0, 24, 5);
        g.lineStyle(1, 0xc0b090, 1); g.strokeRoundedRect(0, 0, 48, 90, 6);
      });
    });

    t.push(() => {
      this.makeTexture('building-stepped', 60, 85, (g) => {
        g.fillStyle(0xd8e0e8); g.fillRect(0, 60, 60, 25);
        g.fillStyle(0xe0e8f0); g.fillRect(8, 30, 44, 35);
        g.fillStyle(0xe8f0f8); g.fillRect(16, 8, 28, 28);
        g.fillStyle(0xf0f4f8); g.fillRect(22, 0, 16, 12);
        g.lineStyle(1, 0xb8c8d8, 0.8);
        g.lineBetween(0, 60, 60, 60); g.lineBetween(8, 30, 52, 30); g.lineBetween(16, 8, 44, 8);
        g.fillStyle(0x88a8c0, 0.8);
        for (let i = 0; i < 4; i++) g.fillRect(4 + i * 14, 65, 10, 14);
        for (let i = 0; i < 3; i++) g.fillRect(12 + i * 12, 35, 8, 10);
        g.fillRect(20, 12, 8, 8); g.fillRect(32, 12, 8, 8);
        g.lineStyle(1, 0xb0b8c0, 0.8); g.strokeRect(0, 0, 60, 85);
      });
    });

    t.push(() => {
      this.makeTexture('building-office-wide', 80, 55, (g) => {
        g.fillStyle(0xe8e0d8); g.fillRect(0, 0, 80, 55);
        g.fillStyle(0xc0d8e8); g.fillRect(4, 8, 72, 40);
        g.fillStyle(0xd0c8c0); g.fillRect(0, 0, 80, 8); g.fillRect(0, 47, 80, 8);
        g.fillStyle(0xd8e8f0, 0.6);
        for (let i = 0; i < 5; i++) g.fillRect(4 + i * 14, 8, 10, 40);
        g.fillStyle(0xc0c8d0); g.fillRect(30, 44, 20, 6);
        g.fillStyle(0x809ab0, 0.9); g.fillRect(34, 46, 12, 9);
        g.lineStyle(1, 0xb8b0a8, 0.8); g.strokeRect(0, 0, 80, 55);
      });
    });

    t.push(() => {
      this.makeTexture('building-residential-tower', 44, 80, (g) => {
        g.fillStyle(0xf4ecd8); g.fillRect(0, 0, 44, 80);
        for (let f = 0; f < 6; f++) {
          g.fillStyle(0xe4d8c0); g.fillRect(0, 12 + f * 11, 44, 4);
          g.lineStyle(1, 0xd0c4a8, 0.6); g.lineBetween(0, 12 + f * 11, 44, 12 + f * 11);
        }
        g.fillStyle(0xa8c8e0, 0.85);
        for (let f = 0; f < 6; f++) {
          g.fillRect(6, 15 + f * 11, 12, 8); g.fillRect(26, 15 + f * 11, 12, 8);
        }
        g.fillStyle(0xd0c4a8); g.fillRect(0, 70, 44, 10);
        g.fillStyle(0x88a8c0, 0.9); g.fillRect(16, 72, 12, 8);
        g.fillStyle(0xe0d8c8); g.fillRect(0, 0, 44, 6);
        g.lineStyle(1, 0xc8bca8); g.strokeRect(0, 0, 44, 80);
      });
    });

    t.push(() => {
      this.makeTexture('building-house', 62, 48, (g) => {
        // Roof first — body will sit over the base of the triangle
        g.fillStyle(0xb8907a);
        g.fillTriangle(-2, 18, 31, 0, 64, 18);
        g.lineStyle(2, 0x9a7a66);
        g.lineBetween(-2, 18, 31, 0); g.lineBetween(31, 0, 64, 18);
        // Body
        g.fillStyle(0xf5ece0); g.fillRect(0, 16, 62, 32);
        // Door
        g.fillStyle(0x7a5840); g.fillRect(24, 29, 14, 19);
        g.fillStyle(0x90b8d0, 0.8); g.fillRect(27, 31, 8, 6);
        // Windows
        g.fillStyle(0x90b8d0, 0.85);
        g.fillRect(5, 21, 14, 12); g.fillRect(43, 21, 14, 12);
        g.lineStyle(1, 0xc8b8a0, 0.8);
        g.strokeRect(5, 21, 14, 12); g.strokeRect(43, 21, 14, 12);
        g.lineStyle(1, 0xd0c0a8, 0.8); g.strokeRect(0, 16, 62, 32);
      });
    });

    t.push(() => {
      this.makeTexture('building-bungalow', 70, 38, (g) => {
        g.fillStyle(0xe8f0e0); g.fillRect(0, 10, 70, 28);
        g.fillStyle(0xc0ccb8); g.fillRect(-2, 6, 74, 8);
        g.fillStyle(0xd0d8c8); g.fillRect(42, 16, 24, 22);
        g.lineStyle(1, 0xb0b8a8, 0.6);
        for (let i = 1; i < 4; i++) g.lineBetween(42, 16 + i * 5, 66, 16 + i * 5);
        g.fillStyle(0x6a8058); g.fillRect(8, 19, 11, 19);
        g.fillStyle(0x90b0c8, 0.8); g.fillRect(22, 16, 14, 10);
        g.lineStyle(1, 0xb0b8a8, 0.8); g.strokeRect(0, 6, 70, 32);
      });
    });

    t.push(() => {
      this.makeTexture('building-shop', 55, 44, (g) => {
        g.fillStyle(0xf0f0ec); g.fillRect(0, 0, 55, 44);
        g.fillStyle(0xb8d0e0, 0.9); g.fillRect(2, 22, 51, 22);
        g.fillStyle(0xd0c0a0); g.fillRect(0, 20, 55, 4); g.fillRect(0, 40, 55, 4);
        g.fillStyle(0x90b0c8); g.fillRect(20, 26, 15, 18);
        g.fillStyle(0x2a4a6a); g.fillRect(0, 0, 55, 16);
        g.fillStyle(0x3a5a7a); g.fillRect(4, 3, 47, 10);
        g.fillStyle(0x6a8a5a, 0.8); g.fillRect(0, 18, 55, 5);
        g.lineStyle(1, 0xb8b0a0, 0.8); g.strokeRect(0, 0, 55, 44);
      });
    });

    // ── NATURE ────────────────────────────────────────────────
    t.push(() => {
      this.statusText.setText('PLANTING TREES...');
      this.makeTexture('tree-city', 24, 32, (g) => {
        g.fillStyle(0x7a5230); g.fillRect(9, 20, 6, 12);
        g.fillStyle(0x3a8c1a); g.fillCircle(12, 14, 12);
        g.fillStyle(0x4aa020, 0.5); g.fillCircle(10, 12, 8);
      });
    });

    t.push(() => {
      this.makeTexture('tree-forest', 20, 28, (g) => {
        g.fillStyle(0x6a4020); g.fillRect(8, 18, 4, 10);
        g.fillStyle(0x1e5c0e); g.fillCircle(10, 12, 10);
        g.fillStyle(0x2a7018, 0.5); g.fillCircle(8, 10, 7);
        g.fillStyle(0x184a0a, 0.4); g.fillCircle(13, 14, 5);
      });
    });

    t.push(() => {
      this.makeTexture('tree-palm', 18, 30, (g) => {
        g.fillStyle(0x8b5e30); g.fillRect(7, 16, 4, 14);
        g.fillStyle(0x5aba28);
        g.fillEllipse(9, 10, 16, 6); g.fillEllipse(4, 8, 12, 5);
        g.fillEllipse(14, 8, 12, 5); g.fillEllipse(9, 4, 10, 5);
        g.fillStyle(0x8b6030); g.fillCircle(8, 16, 2); g.fillCircle(11, 15, 2);
      });
    });

    t.push(() => {
      this.makeTexture('bush', 16, 12, (g) => {
        g.fillStyle(0x2d6e1a);
        g.fillCircle(5, 7, 5); g.fillCircle(11, 7, 5); g.fillCircle(8, 5, 5);
      });
    });

    t.push(() => {
      this.makeTexture('rock', 14, 10, (g) => {
        g.fillStyle(0x7a7a7a); g.fillEllipse(7, 6, 14, 10);
        g.fillStyle(0x999999, 0.5); g.fillEllipse(5, 4, 6, 4);
      });
    });

    t.push(() => {
      this.makeTexture('signpost', 20, 36, (g) => {
        g.fillStyle(0x8b6030); g.fillRect(9, 0, 3, 36);
        g.fillStyle(0xf5e0a0); g.fillRect(1, 4, 18, 14);
        g.lineStyle(1, 0x8b4513); g.strokeRect(1, 4, 18, 14);
      });
    });

    t.push(() => {
      this.makeTexture('dock', 80, 30, (g) => {
        g.fillStyle(0x7a6040); g.fillRect(0, 0, 80, 30);
        g.lineStyle(1, 0x5a4020);
        for (let y = 6; y < 30; y += 8) g.lineBetween(0, y, 80, y);
        g.lineStyle(2, 0x4a3010); g.strokeRect(0, 0, 80, 30);
      });
    });

    // ── STREET LIGHTS ─────────────────────────────────────────
    t.push(() => {
      this.statusText.setText('INSTALLING LIGHTS...');
      this.makeTexture('streetlight-day', 8, 40, (g) => {
        g.fillStyle(0x8090a0); g.fillRect(3, 8, 2, 32); g.fillRect(1, 6, 6, 2);
        g.fillStyle(0x606870); g.fillEllipse(4, 5, 8, 6);
        g.fillStyle(0x909898); g.fillEllipse(4, 7, 6, 3);
      });
    });

    t.push(() => {
      this.makeTexture('streetlight-night', 8, 40, (g) => {
        g.fillStyle(0x708090); g.fillRect(3, 8, 2, 32); g.fillRect(1, 6, 6, 2);
        g.fillStyle(0x506070); g.fillEllipse(4, 5, 8, 6);
        g.fillStyle(0xffe880); g.fillEllipse(4, 7, 6, 4);
        g.fillStyle(0xffee88, 0.3); g.fillCircle(4, 6, 8);
      });
    });

    // ── VEHICLES ──────────────────────────────────────────────
    t.push(() => {
      this.statusText.setText('SPAWNING VEHICLES...');
      this.makeTexture('vehicle-car', 24, 14, (g) => {
        g.fillStyle(0xe84040); g.fillRoundedRect(0, 2, 24, 10, 2);
        g.fillStyle(0xc8e8f8, 0.9); g.fillRect(3, 3, 8, 3); g.fillRect(13, 3, 8, 3);
        g.fillStyle(0x222222);
        g.fillCircle(4, 12, 3); g.fillCircle(20, 12, 3);
        g.fillCircle(4, 2, 3);  g.fillCircle(20, 2, 3);
      });
    });

    t.push(() => {
      this.makeTexture('vehicle-car-blue', 24, 14, (g) => {
        g.fillStyle(0x4080e8); g.fillRoundedRect(0, 2, 24, 10, 2);
        g.fillStyle(0xc8e8f8, 0.9); g.fillRect(3, 3, 8, 3); g.fillRect(13, 3, 8, 3);
        g.fillStyle(0x222222);
        g.fillCircle(4, 12, 3); g.fillCircle(20, 12, 3);
        g.fillCircle(4, 2, 3);  g.fillCircle(20, 2, 3);
      });
    });

    t.push(() => {
      this.makeTexture('vehicle-car-yellow', 24, 14, (g) => {
        g.fillStyle(0xf0c030); g.fillRoundedRect(0, 2, 24, 10, 2);
        g.fillStyle(0xc8e8f8, 0.9); g.fillRect(3, 3, 8, 3); g.fillRect(13, 3, 8, 3);
        g.fillStyle(0x222222);
        g.fillCircle(4, 12, 3); g.fillCircle(20, 12, 3);
        g.fillCircle(4, 2, 3);  g.fillCircle(20, 2, 3);
      });
    });

    t.push(() => {
      this.makeTexture('vehicle-motorcycle', 18, 9, (g) => {
        g.fillStyle(0x333333); g.fillRoundedRect(2, 2, 14, 5, 2);
        g.fillStyle(0x111111); g.fillCircle(3, 7, 3); g.fillCircle(15, 7, 3);
        g.fillStyle(0x666666); g.fillCircle(3, 7, 1.5); g.fillCircle(15, 7, 1.5);
      });
    });

    t.push(() => {
      this.makeTexture('vehicle-bicycle', 16, 10, (g) => {
        g.fillStyle(0x4a9040); g.fillRect(5, 4, 6, 2);
        g.lineStyle(1, 0x4a9040);
        g.lineBetween(4, 5, 2, 8); g.lineBetween(12, 5, 14, 8);
        g.lineStyle(1, 0x333333);
        g.strokeCircle(3, 8, 3); g.strokeCircle(13, 8, 3);
      });
    });

    t.push(() => {
      this.makeTexture('vehicle-boat', 32, 18, (g) => {
        g.fillStyle(0x8b4513); g.fillEllipse(16, 14, 32, 10);
        g.fillStyle(0xc8a060); g.fillRect(6, 6, 20, 8);
        g.lineStyle(2, 0x6a3410); g.lineBetween(16, 0, 16, 14);
      });
    });

    t.push(() => {
      this.makeTexture('vehicle-tram', 50, 20, (g) => {
        g.fillStyle(0xe8a020); g.fillRoundedRect(0, 2, 50, 16, 3);
        g.fillStyle(0xd09010); g.fillRect(0, 2, 50, 5);
        g.fillStyle(0xc8e8f8, 0.8);
        for (let i = 0; i < 5; i++) g.fillRect(3 + i * 9, 9, 6, 6);
        g.lineStyle(1, 0xc08010); g.strokeRoundedRect(0, 2, 50, 16, 3);
      });
    });

    // ── CHARACTERS ────────────────────────────────────────────
    t.push(() => {
      this.statusText.setText('SUMMONING CHARACTERS...');
      this.makeTexture('player-suit', 20, 20, (g) => {
        g.fillStyle(0x000000, 0.2); g.fillEllipse(10, 19, 14, 5);
        g.fillStyle(0x1a1a2e); g.fillCircle(10, 13, 8);
        g.fillStyle(0xffffff); g.fillTriangle(8, 9, 10, 14, 12, 9);
        g.fillStyle(0xd4a820); g.fillTriangle(9, 10, 10, 15, 11, 10);
        g.fillStyle(0xf5c5a0); g.fillCircle(10, 6, 5);
        // Hair — use a filled rectangle as safe fallback (no fillArc needed)
        g.fillStyle(0x2a1a0a); g.fillRect(6, 1, 9, 4);
        g.lineStyle(1, 0x0a0a1e); g.strokeCircle(10, 13, 8);
      });
    });

    t.push(() => {
      this.makeTexture('npc-business', 16, 16, (g) => {
        g.fillStyle(0x000000, 0.15); g.fillEllipse(8, 15, 10, 4);
        g.fillStyle(0x3a5a8c); g.fillCircle(8, 10, 6);
        g.fillStyle(0xf5c5a0); g.fillCircle(8, 5, 4);
        g.fillStyle(0x2a1a0a); g.fillRect(5, 2, 7, 4);
      });
    });

    t.push(() => {
      this.makeTexture('npc-casual', 16, 16, (g) => {
        g.fillStyle(0x000000, 0.15); g.fillEllipse(8, 15, 10, 4);
        g.fillStyle(0xe85c30); g.fillCircle(8, 10, 6);
        g.fillStyle(0x8b5e3c); g.fillCircle(8, 5, 4);
        g.fillStyle(0x3a2a1a); g.fillRect(5, 2, 7, 4);
      });
    });

    t.push(() => {
      this.makeTexture('npc-female', 16, 16, (g) => {
        g.fillStyle(0x000000, 0.15); g.fillEllipse(8, 15, 10, 4);
        g.fillStyle(0xe830a0); g.fillEllipse(8, 11, 13, 9);
        g.fillStyle(0xf5c5a0); g.fillCircle(8, 5, 4);
        g.fillStyle(0x8b2060); g.fillRect(4, 1, 9, 5);
      });
    });

    t.push(() => {
      this.makeTexture('npc-security', 16, 16, (g) => {
        g.fillStyle(0x000000, 0.15); g.fillEllipse(8, 15, 10, 4);
        g.fillStyle(0x1a1a1a); g.fillCircle(8, 10, 6);
        g.fillStyle(0xf5c5a0); g.fillCircle(8, 5, 4);
        g.fillStyle(0x111111); g.fillRect(5, 2, 6, 4);
      });
    });

    // ── ANIMALS ───────────────────────────────────────────────
    t.push(() => {
      this.statusText.setText('RELEASING ANIMALS...');
      this.makeTexture('animal-dog', 14, 11, (g) => {
        g.fillStyle(0xc8a464); g.fillEllipse(6, 7, 10, 6); g.fillCircle(11, 5, 3);
        g.fillStyle(0xb89050); g.fillRect(2, 8, 2, 3); g.fillRect(5, 8, 2, 3);
        g.fillRect(8, 8, 2, 3); g.fillRect(11, 8, 2, 3);
      });
    });

    t.push(() => {
      this.makeTexture('animal-cat', 12, 11, (g) => {
        g.fillStyle(0x888888); g.fillEllipse(6, 7, 10, 7); g.fillCircle(10, 4, 3);
        g.fillStyle(0x707070);
        g.fillTriangle(8, 1, 10, 4, 12, 1);
        g.lineStyle(1, 0x707070); g.lineBetween(11, 7, 12, 10);
      });
    });

    t.push(() => {
      this.makeTexture('animal-bird', 9, 7, (g) => {
        g.fillStyle(0x4040e8); g.fillEllipse(5, 4, 8, 5);
        g.fillStyle(0x6060ff, 0.7); g.fillEllipse(4, 3, 5, 3);
        g.fillStyle(0xffa500); g.fillTriangle(8, 4, 10, 3, 10, 5);
        g.fillStyle(0x222222); g.fillCircle(7, 3, 1);
      });
    });

    t.push(() => {
      this.makeTexture('animal-deer', 14, 16, (g) => {
        g.fillStyle(0xc87840); g.fillEllipse(7, 12, 10, 7); g.fillCircle(11, 6, 4);
        g.fillStyle(0xb86830);
        g.fillRect(3, 13, 2, 4); g.fillRect(6, 14, 2, 3);
        g.fillRect(9, 13, 2, 4); g.fillRect(12, 14, 2, 3);
        g.lineStyle(1, 0x8b5020);
        g.lineBetween(9, 3, 8, 0); g.lineBetween(9, 3, 11, 0);
      });
    });

    t.push(() => {
      this.makeTexture('animal-fish', 10, 7, (g) => {
        g.fillStyle(0x40c8e0); g.fillEllipse(5, 4, 9, 5);
        g.fillStyle(0x30a8c0); g.fillTriangle(0, 4, 3, 1, 3, 7);
        g.fillStyle(0x222222); g.fillCircle(8, 3, 1);
      });
    });

    // ── UI MINIMAP DOTS ───────────────────────────────────────
    t.push(() => {
      this.statusText.setText('FINALIZING...');
      this.makeTexture('minimap-player', 6, 6, (g) => {
        g.fillStyle(0x00f5ff); g.fillCircle(3, 3, 3);
      });
    });

    t.push(() => {
      // Plus/cross marker for info buildings (fillStar not in Phaser API)
      this.makeTexture('minimap-info', 7, 7, (g) => {
        g.fillStyle(0xf0c030);
        g.fillRect(0, 2, 7, 3);  // horizontal bar
        g.fillRect(2, 0, 3, 7);  // vertical bar
      });
    });

    t.push(() => {
      this.makeTexture('minimap-vehicle', 5, 4, (g) => {
        g.fillStyle(0xffffff); g.fillRect(0, 0, 5, 4);
      });
    });

    // ── INFO BUILDINGS (8 landmarks) ──────────────────────────
    t.push(() => {
      this.statusText.setText('BUILDING LANDMARKS...');
      this._makeInfoBuilding('info-home',       68,  95, 0xf8f4ee, 0xd4a820);
    });
    t.push(() => this._makeInfoBuilding('info-about',      65,  85, 0xf0eef8, 0x8070c8));
    t.push(() => this._makeInfoBuilding('info-projects',   75,  90, 0xe8f4ec, 0x50a870));
    t.push(() => this._makeInfoBuilding('info-skills',     60,  80, 0xfef0e8, 0xd07840));
    t.push(() => this._makeInfoBuilding('info-services',   80,  70, 0xe8f0f8, 0x4880c0));
    t.push(() => this._makeInfoBuilding('info-experience', 65,  95, 0xf4f0e8, 0xa08040));
    t.push(() => this._makeInfoBuilding('info-contact',    55, 110, 0xe8f8f0, 0x40a880));
    t.push(() => this._makeInfoBuilding('info-blog',       70,  75, 0xf8eef0, 0xc05880));
  }

  /* ── Info building factory (consistent futuristic-clean look) */
  _makeInfoBuilding(key, w, h, bodyColor, accentColor) {
    this.makeTexture(key, w, h, (g) => {
      // Soft glow halo behind building
      g.fillStyle(accentColor, 0.2);
      g.fillRoundedRect(-3, -3, w + 6, h + 6, 5);

      // Building body
      g.fillStyle(bodyColor);
      g.fillRoundedRect(0, 0, w, h, 3);

      // Window grid (rows × cols of small panels)
      const cols = Math.max(1, Math.floor(w / 18));
      const rows = Math.max(1, Math.floor((h - 32) / 14));
      g.fillStyle(accentColor, 0.28);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++)
          g.fillRect(6 + c * 18, 22 + r * 14, 10, 9);

      // Accent roof band
      g.fillStyle(accentColor);
      g.fillRect(0, 0, w, 10);
      // Subtle highlight on band
      g.fillStyle(0xffffff, 0.25);
      g.fillRect(4, 2, w - 8, 4);

      // Door (arched top via rounded rect)
      g.fillStyle(accentColor, 0.85);
      g.fillRoundedRect(
        Math.round(w / 2) - 9, h - 24,
        18, 24,
        { tl: 5, tr: 5, bl: 0, br: 0 }
      );
      // Door glass panel
      g.fillStyle(0xffffff, 0.4);
      g.fillRoundedRect(
        Math.round(w / 2) - 6, h - 22,
        12, 18,
        { tl: 3, tr: 3, bl: 0, br: 0 }
      );

      // Glowing outline (last — on top of everything)
      g.lineStyle(2, accentColor, 0.9);
      g.strokeRoundedRect(0, 0, w, h, 3);
    });
  }
}
