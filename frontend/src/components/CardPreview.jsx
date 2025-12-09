import { useState } from 'react'
import useCardStore from '../hooks/useCardStore'
import ArtSelectorModal from './ArtSelectorModal'

function CardPreview({ card }) {
  if (!card) return null

  const [showArtModal, setShowArtModal] = useState(false)
  const { removeCard, updateQuantity, updateCard } = useCardStore()
  const displayType = card.typeLineTranslated || card.typeLine
  const displayText = card.oracleTextTranslated || card.oracleText

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = card.renderedImage || card.artCrop
    link.download = `${card.name.replace(/[^a-z0-9]/gi, '_')}.png`
    link.click()
  }

  const handleDelete = () => {
    removeCard(card.id, card.timestamp)
  }

  const handleIncrement = (e) => {
    e.stopPropagation()
    updateQuantity(card.id, card.timestamp, 1)
  }

  const handleDecrement = (e) => {
    e.stopPropagation()
    if (card.quantity > 1) {
      updateQuantity(card.id, card.timestamp, -1)
    }
  }

  const imageToShow = card.renderedImage || card.artCrop

  return (
    <>
      <div className="card-item">
        <button 
          className="quantity-btn quantity-minus"
          onClick={handleDecrement}
          title="Diminuir quantidade"
        >
          −
        </button>
        <button 
          className="quantity-btn quantity-plus"
          onClick={handleIncrement}
          title="Aumentar quantidade"
        >
          +
        </button>

        {imageToShow ? (
          <img 
            src={imageToShow} 
            alt={card.name}
            style={{ aspectRatio: '5/7', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            aspectRatio: '5/7',
            background: 'linear-gradient(135deg, rgba(243, 156, 18, 0.2) 0%, rgba(142, 68, 173, 0.2) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#666',
            fontSize: '14px'
          }}>
            Renderizando...
          </div>
        )}
        
        <div className="card-overlay">
          <div className="quantity-display">
            {card.quantity || 1}
          </div>
          
          <div style={{ display: 'flex', gap: '15px' }}>
            <button className="btn-icon" onClick={() => setShowArtModal(true)} title="Trocar Arte">
              ✏️
            </button>
            <button className="btn-icon" onClick={handleDownload} title="Download PNG">
              💾
            </button>
            <button className="btn-icon" onClick={handleDelete} title="Remover">
              🗑️
            </button>
          </div>
        </div>
        
        <div className="card-info">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 className="card-name">{card.nameTranslated || card.name}</h4>
            <span className="quantity-badge">
              {card.quantity || 1}x
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              {card.renderedImage && (
                <span style={{ 
                  color: '#2ecc71', 
                  fontSize: '11px', 
                  fontWeight: '600',
                  background: 'rgba(46, 204, 113, 0.15)',
                  padding: '3px 8px',
                  borderRadius: '4px'
                }}>
                  ✓ Renderizada
                </span>
              )}
              {card.nameTranslated && (
                <span style={{ 
                  color: '#e74c3c', 
                  fontSize: '11px', 
                  fontWeight: '600',
                  background: 'rgba(231, 76, 60, 0.15)',
                  padding: '3px 8px',
                  borderRadius: '4px'
                }} title={`Original: ${card.name}`}>
                  ⚠️ Nome traduzido
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {showArtModal && (
        <ArtSelectorModal
          card={card}
          currentTheme={window.currentTheme || 'dark'}
          onClose={() => setShowArtModal(false)}
          onSelectArt={async (print) => {
            // Verifica se é terreno básico
            const terrenosBasicos = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Planície', 'Ilha', 'Pântano', 'Montanha', 'Floresta']
            const ehTerrenoBasico = terrenosBasicos.some(t => card.name.includes(t))
            
            if (ehTerrenoBasico) {
              // Terreno básico: usa imagem direta sem renderizar
              updateCard(card.id, card.timestamp, { 
                artCrop: print.artCrop,
                renderedImage: print.artCrop
              })
              setShowArtModal(false)
              return
            }
            
            // Outras cartas: renderiza com nova arte
            const updatedCard = { ...card, artCrop: print.artCrop }
            
            try {
              const response = await fetch('http://localhost:5000/api/cards/render', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedCard)
              })
              
              if (response.ok) {
                const blob = await response.blob()
                const reader = new FileReader()
                reader.onloadend = () => {
                  updateCard(card.id, card.timestamp, { 
                    artCrop: print.artCrop,
                    renderedImage: reader.result 
                  })
                }
                reader.readAsDataURL(blob)
              }
            } catch (error) {
              console.error('Erro ao re-renderizar:', error)
            }
            
            setShowArtModal(false)
          }}
        />
      )}
    </>
  )
}

export default CardPreview
