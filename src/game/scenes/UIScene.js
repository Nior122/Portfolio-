import Phaser from 'phaser';

/**
 * UIScene — runs in parallel with MainScene, always on top.
 *
 * Owns Phaser-side HUD elements: floating name labels, interaction
 * prompt bubbles, and any game-canvas overlays that need to follow
 * world objects but not scroll with the camera.
 *
 * This scene's camera is fixed (no scroll) so elements placed here
 * stay at screen coordinates regardless of world camera movement.
 *
 * Stage E2: empty shell.
 * Stage E4: floating labels for info buildings.
 * Stage E5: interaction prompt "ENTER [E]" bubble.
 */
export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    // Fixed camera — UIScene elements always stay at screen position
    this.cameras.main.setScroll(0, 0);
  }

  update() {
    // Label tracking — Stage E4
  }
}
