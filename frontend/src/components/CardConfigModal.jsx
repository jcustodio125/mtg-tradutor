import { useState } from 'react'

function CardConfigModal({ card, onClose, onSave }) {
  const [localFontSizes, setLocalFontSizes] = useState({
    name: card.fontSizes?.name || 32,
    type: card.fontSizes?.type || 28,
    text: card.fontSizes?.text || 30,
    power: card.fontSizes?.power || 32
  })

  const defaultSizes = { name: 32, type: 28, text: 30, power: 32 }

  const handleReset = () => {
    setLocalFontSizes(defaultSizes)
  }

  const handleSave = () => {
    onSave(localFontSizes)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ color: '#f39c12', fontSize: '20px', fontWeight: '600', margin: 0 }}>
            ⚙️ Configurar: {card.name}
          </h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '24px' }}>
          <div>
            <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span>📝 Nome</span>
              <span style={{ color: '#f39c12' }}>{localFontSizes.name}px</span>
            </label>
            <input
              type="range"
              className="slider"
              min="20"
              max="40"
              value={localFontSizes.name}
              onChange={(e) => setLocalFontSizes({...localFontSizes, name: parseInt(e.target.value)})}
            />
          </div>

          <div>
            <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span>🏷️ Tipo</span>
              <span style={{ color: '#f39c12' }}>{localFontSizes.type}px</span>
            </label>
            <input
              type="range"
              className="slider"
              min="16"
              max="32"
              value={localFontSizes.type}
              onChange={(e) => setLocalFontSizes({...localFontSizes, type: parseInt(e.target.value)})}
            />
          </div>

          <div>
            <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span>📄 Texto</span>
              <span style={{ color: '#f39c12' }}>{localFontSizes.text}px</span>
            </label>
            <input
              type="range"
              className="slider"
              min="14"
              max="40"
              value={localFontSizes.text}
              onChange={(e) => setLocalFontSizes({...localFontSizes, text: parseInt(e.target.value)})}
            />
          </div>

          <div>
            <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span>💪 P/T</span>
              <span style={{ color: '#f39c12' }}>{localFontSizes.power}px</span>
            </label>
            <input
              type="range"
              className="slider"
              min="20"
              max="40"
              value={localFontSizes.power}
              onChange={(e) => setLocalFontSizes({...localFontSizes, power: parseInt(e.target.value)})}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={handleReset}
            style={{
              flex: 1,
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '8px',
              padding: '12px',
              color: '#fff',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
          >
            ↻ Resetar
          </button>
          <button
            onClick={handleSave}
            className="btn-primary"
            style={{ flex: 2, margin: 0 }}
          >
            💾 Salvar
          </button>
        </div>
      </div>
    </div>
  )
}

export default CardConfigModal
