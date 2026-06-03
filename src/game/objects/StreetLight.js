import Phaser from 'phaser';

/**
 * StreetLight — a single lamp post placed along a road.
 *
 * Day:   plain gray metal pole, no glow.
 * Night: warm yellow lamp head + ground light pool.
 *
 * update() is called each frame from MainScene to cull
 * glow objects when the player is far away (performance).
 */
export default class StreetLight {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y      – pole base world Y
   * @param {'left'|'right'} side – which side of road (affects flip + pool offset)
   */
  constructor(scene, x, y, side = 'left') {
    this.scene   = scene;
    this.isNight = false;
    this._side   = side;

    /* ── Pole sprite ─────────────────────────────────────────── */
    this.pole = scene.add.image(x, y, 'streetlight-day')
      .setDepth(6.5)
      .setOrigin(0.5, 1)   // anchor at base
      .setScale(1.2);      // slightly larger so it's readable at game zoom

    if (side === 'right') this.pole.setFlipX(true);

    /* ── Ground light pool (night, ellipse beneath lamp) ─────── */
    const poolOffX = side === 'right' ? 6 : -6;
    this.lightPool = scene.add.ellipse(
      x + poolOffX,
      y - 8,
      38, 18,
      0xffe880,
      0          // invisible by default
    ).setDepth(3.5);

    /* ── Lamp head glow circle (night, ADD blend) ────────────── */
    const glowOffX = side === 'right' ? 3 : -3;
    this.lampGlow = scene.add.circle(
      x + glowOffX,
      y - 36,
      11,
      0xffee88,
      0          // invisible by default
    ).setDepth(7).setBlendMode(Phaser.BlendModes.ADD);
  }

  /* ── Day / Night mode transition ─────────────────────────── */
  setNightMode(isNight) {
    this.isNight = isNight;

    if (isNight) {
      this.pole.setTexture('streetlight-night');

      // Fade in ground pool
      this.scene.tweens.add({
        targets:  this.lightPool,
        alpha:    0.25,
        duration: 800,
        ease:     'Sine.easeOut',
      });

      // Fade in lamp head with warm-up flicker
      this.scene.tweens.add({
        targets:  this.lampGlow,
        alpha:    0.5,
        duration: 400,
        ease:     'Sine.easeOut',
        onComplete: () => {
          this.scene.time.delayedCall(100, () => {
            this.scene.tweens.add({
              targets:  this.lampGlow,
              alpha:    { from: 0.3, to: 0.75 },
              duration: 110,
              yoyo:     true,
              repeat:   3,
              onComplete: () => {
                this.scene.tweens.add({
                  targets: this.lampGlow, alpha: 0.7,
                  duration: 300, ease: 'Sine.easeOut',
                });
              },
            });
          });
        },
      });

    } else {
      this.pole.setTexture('streetlight-day');

      this.scene.tweens.add({
        targets:  [this.lightPool, this.lampGlow],
        alpha:    0,
        duration: 1200,
        ease:     'Sine.easeIn',
      });
    }
  }

  /* ── Per-frame culling (hide glow when player far away) ───── */
  update(playerX, playerY) {
    if (!this.isNight) return;

    const dist = Phaser.Math.Distance.Between(
      playerX, playerY, this.pole.x, this.pole.y
    );

    this.lampGlow.setVisible(dist < 300);
    this.lightPool.setVisible(dist < 350);
  }

  /* ── Cleanup ─────────────────────────────────────────────── */
  destroy() {
    this.pole.destroy();
    this.lightPool.destroy();
    this.lampGlow.destroy();
  }
}
