/** BookOverlay — full-screen book popup triggered when player enters an info building. Populated in Stage E5. */
export default function BookOverlay({ buildingId, onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.85)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 16,
    }}>
      <p style={{ color: '#00f5ff', fontFamily: 'monospace', fontSize: 14, letterSpacing: 2 }}>
        OPENING: {buildingId?.toUpperCase()}
      </p>
      <button
        onClick={onClose}
        style={{
          padding: '10px 24px', background: 'transparent',
          border: '1px solid #00f5ff', borderRadius: 3,
          color: '#00f5ff', fontFamily: 'monospace', fontSize: 12,
          cursor: 'pointer', letterSpacing: 1,
        }}
      >
        CLOSE ✕
      </button>
    </div>
  );
}
