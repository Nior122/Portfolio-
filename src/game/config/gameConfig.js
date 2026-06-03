import Phaser from 'phaser';
import PreloadScene from '../scenes/PreloadScene';
import MainScene    from '../scenes/MainScene';
import UIScene      from '../scenes/UIScene';

/**
 * gameConfig.js — Phaser 3 game configuration.
 * Updated in Stage E2: scenes added.
 */
const gameConfig = {
  type: Phaser.AUTO,

  width:  window.innerWidth,
  height: window.innerHeight,

  backgroundColor: '#2d5a1b',

  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false,   // ← set true to visualise hitboxes during development
    },
  },

  scene: [PreloadScene, MainScene, UIScene],

  scale: {
    mode:       Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },

  render: {
    antialias:   false,   // pixel-perfect cartoon rendering
    pixelArt:    false,
    roundPixels: true,
  },

  parent: 'phaser-container',

  input: {
    activePointers: 3,   // multi-touch mobile support
  },
};

export default gameConfig;
