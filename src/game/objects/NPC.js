import Phaser from 'phaser';

/**
 * NPC — a non-interactive background character that patrols waypoints.
 *
 * Patrol behaviour:
 *   Walk toward next waypoint → arrive → wait 0.8-3s → advance → repeat.
 *
 * Visual:
 *   Sprite bobs while walking (sin-based, no extra tween).
 *   Idle tween gently lifts sprite when waiting.
 *   Shadow ellipse tracks body position.
 */
export default class NPC {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {string} textureKey
   * @param {{x:number,y:number}[]} patrolPoints  — 2+ waypoints
   * @param {number} [speed=50]  — px / second
   */
  constructor(scene, x, y, textureKey, patrolPoints, speed = 50) {
    this.scene          = scene;
    this.patrolPoints   = patrolPoints;
    this.currentPointIndex = 0;
    this.speed          = speed;
    this.waitTime       = 0;
    this.isWaiting      = false;

    /* ── Sprite ─────────────────────────────────────────────── */
    this.sprite = scene.physics.add.sprite(x, y, textureKey)
      .setDepth(10)
      .setCollideWorldBounds(true);
    this.sprite.body.setSize(10, 10);
    this.sprite.setScale(0.9 + Math.random() * 0.2); // slight size variation

    /* ── Idle bob tween (paused until NPC waits) ─────────────── */
    this.idleTween = scene.tweens.add({
      targets:  this.sprite,
      y:        { from: y, to: y - 2 },
      duration: 800,
      yoyo:     true,
      repeat:   -1,
      ease:     'Sine.easeInOut',
      paused:   true,
    });

    /* ── Ground shadow ───────────────────────────────────────── */
    this.shadow = scene.add.ellipse(x, y + 6, 12, 5, 0x000000, 0.18)
      .setDepth(9);
  }

  /* ── Per-frame update ─────────────────────────────────────── */
  update(time, delta) {
    /* Waiting at waypoint */
    if (this.isWaiting) {
      this.waitTime -= delta;
      if (this.waitTime <= 0) {
        this.isWaiting = false;
        this._advancePatrol();
        this.idleTween.pause();
        // Snap idle tween to correct y origin for next segment
        this.idleTween.updateTo('y', { from: this.sprite.y, to: this.sprite.y - 2 }, true);
      }
      return;
    }

    const target = this.patrolPoints[this.currentPointIndex];
    const dx = target.x - this.sprite.x;
    const dy = target.y - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    /* Arrived at waypoint */
    if (dist < 3) {
      this.sprite.body.setVelocity(0, 0);
      this.isWaiting = true;
      this.waitTime  = Phaser.Math.Between(800, 3000);
      this.idleTween.resume();
      return;
    }

    /* Walking */
    this.idleTween.pause();
    const vx = (dx / dist) * this.speed;
    const vy = (dy / dist) * this.speed;
    this.sprite.body.setVelocity(vx, vy);

    // Flip to face direction of travel
    if (Math.abs(dx) > Math.abs(dy)) {
      this.sprite.setFlipX(dx < 0);
    }

    // Subtle walking bob (sin wave — no tween, direct y offset)
    const baseY = this.sprite.y;
    this.sprite.y = baseY + Math.sin(time * 0.012) * 0.8;

    // Shadow tracks base body
    this.shadow.setPosition(this.sprite.x, this.sprite.y + 6);
  }

  /* ── Advance to next waypoint (loops) ────────────────────── */
  _advancePatrol() {
    this.currentPointIndex = (this.currentPointIndex + 1) % this.patrolPoints.length;
  }

  /* ── Cleanup ─────────────────────────────────────────────── */
  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
