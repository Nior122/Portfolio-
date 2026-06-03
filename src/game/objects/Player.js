import Phaser from 'phaser';

/**
 * Player — the suited VIP character the user controls.
 *
 * Movement: tap-to-move (velocity-based, not tween).
 * Animations: single-texture bob tween simulates walking.
 * Collision: handled by MainScene physics collider against buildingsGroup + treesGroup.
 */
export default class Player {
  constructor(scene, x, y) {
    this.scene        = scene;
    this.speed        = 120;          // px/s walking
    this.runSpeed     = 220;          // px/s running (for vehicle exit sprint)
    this.currentSpeed = this.speed;
    this.isMoving     = false;
    this.isInVehicle  = false;
    this.targetX      = x;
    this.targetY      = y;
    this.facingDirection = 'down';    // 'up' | 'down' | 'left' | 'right'
    this.onArrive     = null;
    this.currentVehicle = null;
    this.walkTween    = null;
    this.markerAlpha  = 0;

    /* ── Sprite ───────────────────────────────────────────── */
    this.sprite = scene.physics.add.sprite(x, y, 'player-suit');
    this.sprite.setDepth(10);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(12, 12);
    this.sprite.body.setOffset(4, 4);

    /* ── Ground shadow ────────────────────────────────────── */
    this.shadow = scene.add.ellipse(x, y + 8, 14, 6, 0x000000, 0.25);
    this.shadow.setDepth(9);

    /* ── Tap destination marker ───────────────────────────── */
    this.marker = scene.add.graphics();
    this.marker.setDepth(8);
    this.marker.alpha = 0;

    /* ── Name tag ─────────────────────────────────────────── */
    this.nameTag = scene.add.text(x, y - 18, 'JOSEPH CHINECHEREM', {
      fontSize: '5px',
      fontFamily: 'Courier New',
      color: '#ffffff',
      backgroundColor: '#00000088',
      padding: { x: 3, y: 1 },
    }).setOrigin(0.5, 1).setDepth(11);

    /* ── Step dust particles ──────────────────────────────── */
    try {
      this.stepParticles = scene.add.particles(x, y + 6, 'tile-dirt', {
        speed:    { min: 10, max: 25 },
        scale:    { start: 0.25, end: 0 },
        alpha:    { start: 0.5,  end: 0 },
        lifespan: 300,
        quantity:  1,
        frequency: 150,
        emitting:  false,
      });
      this.stepParticles.setDepth(9);
    } catch (e) {
      // Particle API unavailable — non-critical, skip silently
      this.stepParticles = null;
    }
  }

  /* ── Per-frame update ─────────────────────────────────── */
  update(_time, _delta) {
    if (!this.isMoving) return;

    const dx       = this.targetX - this.sprite.x;
    const dy       = this.targetY - this.sprite.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    /* Arrived? */
    if (distance < 4) {
      this.stopMoving();
      if (this.onArrive) { this.onArrive(); this.onArrive = null; }
      return;
    }

    /* Apply velocity toward target */
    const vx = (dx / distance) * this.currentSpeed;
    const vy = (dy / distance) * this.currentSpeed;
    this.sprite.body.setVelocity(vx, vy);

    /* Facing direction */
    if (Math.abs(dx) > Math.abs(dy)) {
      this.facingDirection = dx > 0 ? 'right' : 'left';
    } else {
      this.facingDirection = dy > 0 ? 'down' : 'up';
    }

    /* Follow-along objects */
    this.shadow.setPosition(this.sprite.x, this.sprite.y + 8);
    this.nameTag.setPosition(this.sprite.x, this.sprite.y - 14);
    if (this.stepParticles) {
      this.stepParticles.setPosition(this.sprite.x, this.sprite.y + 6);
    }

    /* Fade the tap marker */
    if (this.markerAlpha > 0) {
      this.markerAlpha = Math.max(0, this.markerAlpha - 0.02);
      this.marker.alpha = this.markerAlpha;
    }
  }

  /* ── Move to world position ───────────────────────────── */
  moveTo(targetX, targetY, onArrive = null) {
    this.targetX      = targetX;
    this.targetY      = targetY;
    this.onArrive     = onArrive;
    this.isMoving     = true;
    this.currentSpeed = this.speed;

    /* Walking bob tween */
    if (this.walkTween) { this.walkTween.stop(); this.walkTween = null; }
    this.walkTween = this.scene.tweens.add({
      targets:  this.sprite,
      scaleX:   { from: 0.95, to: 1.05 },
      scaleY:   { from: 1.05, to: 0.95 },
      duration: 180,
      yoyo:     true,
      repeat:   -1,
      ease:     'Sine.easeInOut',
    });

    /* Step particles */
    if (this.stepParticles) {
      try { this.stepParticles.start(); } catch (_) { /* ignore */ }
    }

    /* Tap marker */
    this.drawMarker(targetX, targetY);
    this.markerAlpha = 1;
    this.marker.alpha = 1;
  }

  /* ── Stop moving ──────────────────────────────────────── */
  stopMoving() {
    this.isMoving = false;
    this.sprite.body.setVelocity(0, 0);

    if (this.walkTween) { this.walkTween.stop(); this.walkTween = null; }
    this.sprite.setScale(1);

    if (this.stepParticles) {
      try { this.stepParticles.stop(); } catch (_) { /* ignore */ }
    }
  }

  /* ── Draw the tap-destination ring ───────────────────── */
  drawMarker(x, y) {
    this.marker.clear();
    this.marker.lineStyle(1.5, 0x00f5ff, 0.8);
    this.marker.strokeCircle(x, y, 8);
    this.marker.lineStyle(1, 0xffffff, 0.6);
    this.marker.strokeCircle(x, y, 4);
    this.marker.fillStyle(0x00f5ff, 1);
    this.marker.fillCircle(x, y, 2);
  }

  /* ── Helpers ──────────────────────────────────────────── */
  getPosition() {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  setVehicleMode(vehicleRef) {
    this.sprite.setVisible(false);
    this.shadow.setVisible(false);
    this.nameTag.setVisible(false);
    this.isInVehicle    = true;
    this.currentVehicle = vehicleRef;
  }

  exitVehicleMode(x, y) {
    this.sprite.setPosition(x, y);
    this.sprite.setVisible(true);
    this.shadow.setVisible(true);
    this.nameTag.setVisible(true);
    this.isInVehicle    = false;
    this.currentVehicle = null;
  }
}
