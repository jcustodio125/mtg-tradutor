import { useState, useEffect } from 'react'
import { themes } from '../utils/themes'

function ArtSelectorModal({ card, onClose, onSelectArt, currentTheme = 'dark' }) {
  const theme = themes[currentTheme]
  const [prints, setPrints] = useState([])
  const [loading, setLoading] = useState(true)
  const [customImage, setCustomImage] = useState(null)

  useEffect(() => {
    fetchPrints()
  }, [])

  const fetchPrints = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/cards/prints?name=${encodeURIComponent(card.name)}`)
      const data = await response.json()
      // Para terrenos básicos, usa imagem completa ao invés de artCrop
      const terrenosBasicos = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Planície', 'Ilha', 'Pântano', 'Montanha', 'Floresta']
      const ehTerrenoBasico = terrenosBasicos.some(t => card.name.includes(t))
      
      if (ehTerrenoBasico) {
        setPrints(data.filter(p => p.imageNormal).map(p => ({ ...p, artCrop: p.imageNormal })))
      } else {
        setPrints(data.filter(p => p.artCrop))
      }
    } catch (error) {
      console.error('Erro ao buscar artes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setCustomImage(reader.result)
        onSelectArt({ artCrop: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '900px', maxHeight: '80vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ color: theme.primary, fontSize: '20px' }}>🎨 Escolher Arte - {card.name}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
            <div className="loading-spinner" style={{ fontSize: '32px' }}>⏳</div>
            <p style={{ marginTop: '10px' }}>Carregando artes...</p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
            gap: '15px' 
          }}>
            {/* Opção de Upload Customizado */}
            <label
              style={{
                cursor: 'pointer',
                borderRadius: '8px',
                overflow: 'hidden',
                border: `2px dashed ${theme.primary}80`,
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '280px',
                background: `${theme.primary}20`
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = theme.primary
                e.currentTarget.style.background = `${theme.primary}40`
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = `${theme.primary}80`
                e.currentTarget.style.background = `${theme.primary}20`
              }}
            >
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>🖼️</div>
              <div style={{ color: theme.primary, fontSize: '14px', fontWeight: '600' }}>Foto Customizada</div>
              <div style={{ color: '#aaa', fontSize: '11px', marginTop: '5px' }}>Clique para enviar</div>
            </label>

            {prints.map((print) => (
              <div
                key={print.id}
                onClick={() => onSelectArt(print)}
                style={{
                  cursor: 'pointer',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  border: '2px solid rgba(255, 255, 255, 0.1)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = theme.primary
                  e.currentTarget.style.transform = 'scale(1.05)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  e.currentTarget.style.transform = 'scale(1)'
                }}
              >
                <img 
                  src={print.artCrop} 
                  alt={print.set}
                  style={{ width: '100%', display: 'block' }}
                />
                <div style={{ 
                  padding: '8px', 
                  background: 'rgba(20, 20, 35, 0.9)',
                  fontSize: '12px',
                  color: '#aaa',
                  textAlign: 'center'
                }}>
                  {print.set}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ArtSelectorModal
