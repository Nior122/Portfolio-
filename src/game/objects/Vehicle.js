import Phaser from 'phaser';
import { EventBus } from '../utils/EventBus';

/**
 * Vehicle — a single driveable object in the world.
 *
 * Movement model: tap-steered. On tap, velocity is set toward tap point.
 * Physics drag (300) slows the vehicle to rest automatically.
 * Player sprite is kept glued to vehicle origin while occupied.
 *
 * Depth guide:
 *   sprite:           9 (above ground, below player)
 *   proximityLabel:   15
 */
export default class Vehicle {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {object} vehicleType  — entry from vehicleTypes.js
   */
  constructor(scene, x, y, vehicleType) {
    this.scene      = scene;
    this.type       = vehicleType;
    this.isOccupied = false;
    this.passenger  = null;
    this._wasNearby = false;

    /* ── Physics sprite ──────────────────────────────────── */
    this.sprite = scene.physics.add.sprite(x, y, vehicleType.texture)
      .setDepth(9)
      .setCollideWorldBounds(true);
    this.sprite.body.setSize(
      Math.max(8, this.sprite.width  - 4),
      Math.max(8, this.sprite.height - 4)
    );
    this.sprite.setDrag(300);
    this.sprite.setMaxVelocity(vehicleType.speed);
    this.sprite.setScale(1.1);

    /* ── Idle engine pulse tween ─────────────────────────── */
    this._idleTween = scene.tweens.add({
      targets:  this.sprite,
      scaleX:   { from: 1.1, to: 1.12 },
      scaleY:   { from: 1.1, to: 1.08 },
      duration: 650,
      yoyo:     true,
      repeat:   -1,
      ease:     'Sine.easeInOut',
    });

    /* ── Invisible interaction zone ──────────────────────── */
    this.interactionZone = scene.add.zone(x, y, 60, 60);
    scene.physics.world.enable(this.interactionZone);
    this.interactionZone.body.setAllowGravity(false);
    this.interactionZone.setDepth(0);

    /* ── Proximity label ─────────────────────────────────── */
    this.proximityLabel = scene.add.text(
      x, y - 22,
      `${vehicleType.emoji} ${vehicleType.label}`,
      {
        fontSize:         '5px',
        fontFamily:       'Courier New',
        color:            '#ffffff',
        backgroundColor:  '#00000099',
        padding:          { x: 3, y: 2 },
      }
    ).setOrigin(0.5, 1).setDepth(15).setAlpha(0);
  }

  /* ── Show / hide label ──────────────────────────────── */
  showProximityLabel() {
    this.scene.tweens.add({ targets: this.proximityLabel, alpha: 1, duration: 200 });
  }

  hideProximityLabel() {
    this.scene.tweens.add({ targets: this.proximityLabel, alpha: 0, duration: 200 });
  }

  /* ── Player enters vehicle ───────────────────────────── */
  enterVehicle(player) {
    this.isOccupied = true;
    this.passenger  = player;

    this._idleTween.pause();

    // Pull player inside visually
    player.sprite.setPosition(this.sprite.x, this.sprite.y);
    player.sprite.setDepth(10);
    player.sprite.setScale(0.7);      // player slightly smaller inside vehicle
    if (player.shadow)  player.shadow.setVisible(false);
    if (player.nameTag) player.nameTag.setVisible(false);

    // Tell player object it's in a vehicle
    player.isInVehicle  = true;
    player.currentVehicle = this;
    if (player.stopMoving) player.stopMoving();

    this.sprite.setDepth(10);
    this.proximityLabel.setAlpha(0);

    EventBus.emit('player:enter-vehicle', { vehicleType: this.type.id });
  }

  /* ── Player exits vehicle ───────────────────────────── */
  exitVehicle() {
    if (!this.passenger) return;

    const exitX = this.sprite.x + 30;
    const exitY = this.sprite.y;

    this.passenger.sprite.setScale(1);
    if (this.passenger.shadow)  this.passenger.shadow.setVisible(true);
    if (this.passenger.nameTag) this.passenger.nameTag.setVisible(true);
    this.passenger.sprite.setPosition(exitX, exitY);
    this.passenger.sprite.setDepth(10);

    this.passenger.isInVehicle   = false;
    this.passenger.currentVehicle = null;

    this.passenger  = null;
    this.isOccupied = false;

    this.sprite.body.setVelocity(0, 0);
    this.sprite.setDepth(9);
    this._idleTween.resume();

    EventBus.emit('player:exit-vehicle', {});
  }

  /* ── Steer toward tap point ─────────────────────────── */
  moveTo(worldX, worldY) {
    const dx   = worldX - this.sprite.x;
    const dy   = worldY - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 10) {
      this.sprite.body.setVelocity(0, 0);
      return;
    }

    const spd = this.type.speed;
    this.sprite.body.setVelocity((dx / dist) * spd, (dy / dist) * spd);

    // Face direction of travel (sprites are drawn facing up → +π/2 offset)
    const angle = Math.atan2(dy, dx);
    this.sprite.setRotation(angle + Math.PI / 2);

    // Glue passenger
    if (this.passenger) {
      this.passenger.sprite.setPosition(this.sprite.x, this.sprite.y);
      this.passenger.sprite.setRotation(angle + Math.PI / 2);
    }
  }

  /* ── Per-frame ──────────────────────────────────────── */
  update() {
    this.interactionZone.setPosition(this.sprite.x, this.sprite.y);
    this.proximityLabel.setPosition(this.sprite.x, this.sprite.y - 22);

    // Keep passenger glued while vehicle coasts
    if (this.isOccupied && this.passenger) {
      this.passenger.sprite.setPosition(this.sprite.x, this.sprite.y);
    }
  }

  /* ── Cleanup ────────────────────────────────────────── */
  destroy() {
    this._idleTween.stop();
    this.sprite.destroy();
    this.interactionZone.destroy();
    this.proximityLabel.destroy();
  }
}
