import Phaser from 'phaser';

const WORLD_W = 2500;
const WORLD_H = 2500;

/**
 * Animal — non-physics wandering creature.
 *
 * Uses add.image (no physics) for performance.
 * Picks random target within wanderRadius of home, moves toward it,
 * picks a new target on a repeating timer.
 */
export default class Animal {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x          home x
   * @param {number} y          home y
   * @param {string} textureKey
   * @param {number} [wanderRadius=150]
   * @param {number} [speedOverride]  — if set, overrides random speed
   */
  constructor(scene, x, y, textureKey, wanderRadius = 150, speedOverride = null) {
    this.scene        = scene;
    this.homeX        = x;
    this.homeY        = y;
    this.wanderRadius = wanderRadius;
    this.targetX      = x;
    this.targetY      = y;
    this.speed        = speedOverride ?? Phaser.Math.Between(30, 55);
    this.fleeing      = false;

    /* ── Sprite (image — no physics, very cheap) ─────────────── */
    this.sprite = scene.add.image(x, y, textureKey).setDepth(8);

    /* ── Wander timer ───────────────────────────────────────── */
    this._wanderEvent = scene.time.addEvent({
      delay:         Phaser.Math.Between(1500, 5000),
      callback:      this._pickNewTarget,
      callbackScope: this,
      loop:          true,
    });

    // Pick first target immediately so animal isn't static
    this._pickNewTarget();
  }

  /* ── Choose a random point within wanderRadius of home ──────── */
  _pickNewTarget() {
    const angle    = Math.random() * Math.PI * 2;
    const distance = Math.random() * this.wanderRadius;
    this.targetX   = Phaser.Math.Clamp(
      this.homeX + Math.cos(angle) * distance, 10, WORLD_W - 10
    );
    this.targetY   = Phaser.Math.Clamp(
      this.homeY + Math.sin(angle) * distance, 10, WORLD_H - 10
    );
  }

  /* ── Per-frame update ─────────────────────────────────────── */
  update(delta) {
    const dx   = this.targetX - this.sprite.x;
    const dy   = this.targetY - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 3) return;  // already at target, wait for timer

    const move = this.speed * (delta / 1000);
    this.sprite.x += (dx / dist) * move;
    this.sprite.y += (dy / dist) * move;

    // Flip to face direction of travel
    this.sprite.setFlipX(dx < 0);
  }

  /* ── Cleanup ─────────────────────────────────────────────── */
  destroy() {
    if (this._wanderEvent) this._wanderEvent.remove();
    this.sprite.destroy();
  }
}
