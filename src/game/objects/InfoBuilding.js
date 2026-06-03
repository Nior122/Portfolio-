import Phaser from 'phaser';
import { EventBus } from '../utils/EventBus';

/**
 * InfoBuilding — a named landmark the player can enter.
 *
 * Entry flow:
 *   1. Player taps building (far away)  → player.moveTo(doorX, doorY)
 *   2. Player arrives at door           → triggerEntry() called
 *   3. Player faces building (200ms)
 *   4. Door scales down (open animation)
 *   5. Player shrinks + fades into door
 *   6. EventBus emits 'player:enter-building'
 *   7. Book overlay opens (React side)
 *
 * Exit flow (called by MainScene after book closes):
 *   1. Player repositioned at door (invisible)
 *   2. Door scales up (opens)
 *   3. Player grows + fades back in
 *   4. Player walks 1 step away from door
 */
export default class InfoBuilding {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x        — building sprite centre x
   * @param {number} y        — building sprite centre y
   * @param {object} buildingData — entry from INFO_BUILDING_POSITIONS
   * @param {number} doorX    — exact door world x
   * @param {number} doorY    — exact door world y
   */
  constructor(scene, x, y, buildingData, doorX, doorY) {
    this.scene        = scene;
    this.buildingData = buildingData;
    this.doorX        = doorX;
    this.doorY        = doorY;
    this.playerNearby = false;

    /* ── Building sprite ─────────────────────────────────────── */
    const texKey = `info-${buildingData.id}`;
    this.sprite  = scene.add.image(x, y, texKey).setDepth(6);

    /* ── Physics body (blocks player from walking through) ───── */
    this.physBody = scene.physics.add.staticImage(x, y, texKey)
      .setDepth(6).setAlpha(0);
    this.physBody.refreshBody();
    if (scene.buildingsGroup) scene.buildingsGroup.add(this.physBody);

    /* ── Sign label above building ───────────────────────────── */
    this.signLabel = scene.add.text(
      buildingData.signX ?? x,
      buildingData.signY ?? (y - this.sprite.height / 2 - 12),
      buildingData.signLabel ?? buildingData.id.toUpperCase(),
      {
        fontSize: '5px',
        fontFamily: 'Courier New',
        color: '#ffffff',
        backgroundColor: '#00000099',
        padding: { x: 4, y: 2 },
        align: 'center',
      }
    ).setOrigin(0.5, 1).setDepth(12);

    /* ── Visual door rectangle (for open/close animation) ───── */
    this.doorSprite = scene.add.rectangle(
      doorX, doorY, 14, 20, 0x4a4a4a, 0.9
    ).setDepth(7);

    /* ── Door highlight (lit up when player nearby) ─────────── */
    this.doorHighlight = scene.add.rectangle(
      doorX, doorY, 14, 20, 0xffffff, 0
    ).setDepth(7.5);

    /* ── Interaction zone — detects player proximity ─────────── */
    this.interactionZone = scene.add.zone(doorX, doorY, 28, 28);
    scene.physics.world.enable(this.interactionZone);
    this.interactionZone.body.setAllowGravity(false);

    /* ── Entry prompt — shown when player is near door ────────── */
    this.entryPrompt = scene.add.text(doorX, doorY - 18, '[ ENTER ]', {
      fontSize: '5px',
      fontFamily: 'Courier New',
      color: '#00f5ff',
      backgroundColor: '#00000099',
      padding: { x: 3, y: 2 },
    }).setOrigin(0.5, 1).setDepth(13).setAlpha(0);

    /* ── Proximity pulse tween on prompt ─────────────────────── */
    this._promptTween = scene.tweens.add({
      targets:  this.entryPrompt,
      alpha:    { from: 0.6, to: 1 },
      duration: 700,
      yoyo:     true,
      repeat:   -1,
      paused:   true,
    });
  }

  /* ── Called each frame by MainScene ──────────────────────── */
  update(playerX, playerY) {
    const dist = Phaser.Math.Distance.Between(
      playerX, playerY, this.doorX, this.doorY
    );
    const nearby = dist < 32;

    if (nearby !== this.playerNearby) {
      this.playerNearby = nearby;
      this._setNearbyState(nearby);
    }
  }

  _setNearbyState(nearby) {
    // Door highlight glow
    this.scene.tweens.add({
      targets:  this.doorHighlight,
      alpha:    nearby ? 0.25 : 0,
      duration: 200,
    });

    // Entry prompt
    if (nearby) {
      this.entryPrompt.setAlpha(0.6);
      this._promptTween.resume();
    } else {
      this._promptTween.pause();
      this.entryPrompt.setAlpha(0);
    }
  }

  /* ── Full door walk-up entry sequence ─────────────────────── */
  triggerEntry(player) {
    // Disable further taps during the sequence
    this.scene.input.enabled = false;

    // Step 1: Walk player precisely to door
    player.moveTo(this.doorX, this.doorY, () => {
      // Step 2: Face the correct direction
      const faceMap = { north: 'up', south: 'down', east: 'right', west: 'left' };
      player.facingDirection = faceMap[this.buildingData.doorFacing] ?? 'up';
      player.stopMoving();

      // Step 3: 200ms pause at door
      this.scene.time.delayedCall(200, () => {

        // Step 4: Door open (scale down)
        this.scene.tweens.add({
          targets:  this.doorSprite,
          scaleY:   0,
          duration: 250,
          ease:     'Back.easeIn',
          onComplete: () => {

            // Step 5: Player steps INTO door
            const stepOffsets = {
              up:    { x: 0,    y: -10 },
              down:  { x: 0,    y:  10 },
              left:  { x: -10,  y: 0   },
              right: { x:  10,  y: 0   },
            };
            const dir   = player.facingDirection;
            const off   = stepOffsets[dir] ?? { x: 0, y: -10 };
            const stepX = player.sprite.x + off.x;
            const stepY = player.sprite.y + off.y;

            // Hide shadow + nameTag during shrink
            if (player.shadow)   player.shadow.setVisible(false);
            if (player.nameTag)  player.nameTag.setVisible(false);

            this.scene.tweens.add({
              targets:  player.sprite,
              x:        stepX,
              y:        stepY,
              scaleX:   0.4,
              scaleY:   0.4,
              alpha:    0,
              duration: 300,
              ease:     'Back.easeIn',
              onComplete: () => {
                // Step 6: Emit — React opens book overlay
                EventBus.emit('player:enter-building', {
                  buildingId: this.buildingData.id,
                });
              },
            });
          },
        });
      });
    });
  }

  /* ── Exit: player re-emerges from door ───────────────────── */
  exitAnimation(player) {
    // Reposition at door, invisible
    player.sprite.setPosition(this.doorX, this.doorY);
    player.sprite.setAlpha(0);
    player.sprite.setScale(0.3, 0.3);

    // Restore door first
    this.scene.tweens.add({
      targets:  this.doorSprite,
      scaleY:   1,
      duration: 200,
      ease:     'Back.easeOut',
      onComplete: () => {

        // Player emerges
        this.scene.tweens.add({
          targets:  player.sprite,
          scaleX:   1,
          scaleY:   1,
          alpha:    1,
          duration: 350,
          ease:     'Back.easeOut',
          onComplete: () => {
            // Restore shadow + nameTag
            if (player.shadow)  player.shadow.setVisible(true);
            if (player.nameTag) player.nameTag.setVisible(true);
            player.shadow?.setPosition(player.sprite.x, player.sprite.y + 8);
            player.nameTag?.setPosition(player.sprite.x, player.sprite.y - 14);

            // Re-enable input
            this.scene.input.enabled = true;
            player.isMoving = false;
            player.sprite.body.setVelocity(0, 0);

            // Walk 1 step away from door
            const awayMap = {
              north: { x: this.doorX,      y: this.doorY + 28 },
              south: { x: this.doorX,      y: this.doorY - 28 },
              east:  { x: this.doorX - 28, y: this.doorY      },
              west:  { x: this.doorX + 28, y: this.doorY      },
            };
            const away = awayMap[this.buildingData.doorFacing]
              ?? { x: this.doorX, y: this.doorY + 28 };
            player.moveTo(away.x, away.y);
          },
        });
      },
    });
  }

  /* ── Cleanup ─────────────────────────────────────────────── */
  destroy() {
    this.sprite.destroy();
    this.physBody.destroy();
    this.signLabel.destroy();
    this.doorSprite.destroy();
    this.doorHighlight.destroy();
    this.interactionZone.destroy();
    this.entryPrompt.destroy();
  }
}
