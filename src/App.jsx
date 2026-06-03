import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import PhaserGame from './PhaserGame';
import LoadingScreen from './components/ui/LoadingScreen';
import HUDOverlay from './components/hud/HUDOverlay';
import BookOverlay from './components/book/BookOverlay';
import { EventBus } from './game/utils/EventBus';

/**
 * App — React shell around the Phaser game world.
 *
 * State flow:
 *   isGameReady : false until Phaser emits 'game:ready'
 *   activeBook  : null | buildingId — which info building is open
 *
 * The Phaser canvas (PhaserGame) is ALWAYS mounted so assets preload
 * while the loading screen plays.
 */
export default function App() {
  const [isGameReady, setIsGameReady] = useState(false);
  const [activeBook,  setActiveBook]  = useState(null);

  useEffect(() => {
    const offReady   = EventBus.on('game:ready',            ()   => setIsGameReady(true));
    const offEnter   = EventBus.on('player:enter-building', (d)  => setActiveBook(d.buildingId));
    const offClose   = EventBus.on('react:close-book',      ()   => setActiveBook(null));

    return () => {
      offReady();
      offEnter();
      offClose();
    };
  }, []);

  return (
    <>
      {/* Phaser canvas — always mounted, preloads while loading screen plays */}
      <PhaserGame />

      {/* Loading screen — exits when Phaser emits 'game:ready' */}
      <AnimatePresence>
        {!isGameReady && <LoadingScreen key="loading" />}
      </AnimatePresence>

      {/* HUD — minimap, day/night toggle, interaction prompts */}
      {isGameReady && <HUDOverlay />}

      {/* Book popup — section content triggered by building entry */}
      <AnimatePresence>
        {activeBook && (
          <BookOverlay
            key={activeBook}
            buildingId={activeBook}
            onClose={() => {
              setActiveBook(null);
              EventBus.emit('react:close-book', {});
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
