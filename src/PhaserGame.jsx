import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import gameConfig from './game/config/gameConfig';
import { EventBus } from './game/utils/EventBus';

/**
 * PhaserGame — React component that owns the Phaser game instance lifecycle.
 *
 * Creates the game on mount, destroys it on unmount.
 * Handles viewport resize with a 100ms debounce.
 * Scenes are injected via gameConfig in Stage E2.
 */
export default function PhaserGame() {
  const gameRef    = useRef(null);
  const resizeRef  = useRef(null);

  useEffect(() => {
    /* Create the Phaser game instance */
    const game = new Phaser.Game(gameConfig);
    gameRef.current = game;

    /* Resize handler — debounced 100ms */
    const handleResize = () => {
      clearTimeout(resizeRef.current);
      resizeRef.current = setTimeout(() => {
        if (gameRef.current) {
          gameRef.current.scale.resize(
            window.innerWidth,
            window.innerHeight
          );
        }
      }, 100);
    };

    window.addEventListener('resize',            handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    return () => {
      window.removeEventListener('resize',            handleResize);
      window.removeEventListener('orientationchange', handleResize);
      clearTimeout(resizeRef.current);

      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div
      id="phaser-container"
      style={{
        position: 'fixed',
        top:      0,
        left:     0,
        width:    '100vw',
        height:   '100dvh',
        zIndex:   1,
      }}
    />
  );
}
