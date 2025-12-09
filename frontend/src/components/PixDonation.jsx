import { useState } from 'react'
import { themes } from '../utils/themes'

function PixDonation({ currentTheme = 'dark' }) {
  const theme = themes[currentTheme]
  const [qrCode, setQrCode] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isFlipped, setIsFlipped] = useState(false)

  const pixKey = "d9116e74-e9f3-4c15-b4fa-216937279e05"

  const generateQRCode = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://localhost:5000/api/pix/qrcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pixKey: pixKey,
          merchant: "JEICKSON CUSTODIO",
          city: "NATAL",
          description: "Apoie o MTG Tradutor"
        })
      })
      const data = await response.json()
      setQrCode(data.qrcodePng)
    } catch (error) {
      console.error('Erro ao gerar QR Code:', error)
    } finally {
      setLoading(false)
    }
  }

  const frontCard = {
    name: "Me Compra um Café?",
    manaCost: "{W}{U}{B}{R}{G}",
    type: "Sorcery",
    text: "Escolha um jogador disposto.\nO jogador escolhido pode pagar {1}. Se ele pagar, você compra três cards e ganha 3 pontos de vida.\nSe nenhum jogador pagar, cada jogador cria um token de Tesouro e você devolve Me Compra um Café? para a sua mão.",
    colors: ["W", "U", "B", "R", "G"]
  }

  const backCard = {
    name: "Jeickson, Arquiteto das Ideias",
    manaCost: "{2}{U}{R}",
    type: "Legendary Creature — Human Artificer",
    text: "Toda vez que você criar um token, conjurar uma mágica de artefato ou gerar uma API funcional, compre um card.\n{T}: Crie um token de artefato chamado \"Protótipo\".\n{U}{R}: Jeickson causa 2 pontos de dano a qualquer alvo e você pode aprender uma habilidade.",
    power: "3",
    toughness: "4",
    colors: ["U", "R"]
  }

  return (
    <div className="panel">
      <h3 style={{ marginBottom: '20px', color: theme.primary, fontSize: '20px', fontWeight: '600' }}>
        ☕ Apoie o Projeto
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }} className="pix-container">
        {/* Carta Dupla Face */}
        <div 
          className="flip-card"
          onMouseEnter={() => setIsFlipped(true)}
          onMouseLeave={() => setIsFlipped(false)}
          style={{ width: '100%', maxWidth: '280px' }}
        >
          <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
            {/* Frente */}
            <div className="flip-card-front">
              <img 
                src="/cafe.png" 
                alt="Me Compra um Café?"
                style={{
                  width: '100%',
                  height: '390px',
                  objectFit: 'cover',
                  borderRadius: '12px'
                }}
              />
            </div>
            
            {/* Verso */}
            <div className="flip-card-back">
              <img 
                src="/jeick.png" 
                alt="Jeickson, Arquiteto das Ideias"
                style={{
                  width: '100%',
                  height: '390px',
                  objectFit: 'cover',
                  borderRadius: '12px'
                }}
              />
            </div>
          </div>
        </div>

        {/* Texto + QR Code */}
        <div style={{ width: '100%', textAlign: 'center' }}>
          <p style={{ color: theme.textSecondary || '#aaa', marginBottom: '20px', lineHeight: '1.6', fontSize: '14px' }}>
            Gostou do projeto? Ajude a manter o MTG Tradutor online! 
            Qualquer valor é bem-vindo 💛
          </p>

          {!qrCode ? (
            <button 
              className="btn-primary" 
              onClick={generateQRCode}
              disabled={loading}
            >
              {loading ? '⏳ Gerando...' : '🎁 Gerar QR Code PIX'}
            </button>
          ) : (
            <div style={{ textAlign: 'center', animation: 'fadeIn 0.5s ease' }}>
              <img 
                src={qrCode} 
                alt="QR Code PIX" 
                style={{ 
                  width: '200px', 
                  height: '200px',
                  margin: '0 auto 16px',
                  border: `3px solid ${theme.primary}50`,
                  borderRadius: '10px',
                  background: '#fff',
                  padding: '8px'
                }}
              />
              <p style={{ color: theme.primary, fontSize: '13px', marginBottom: '12px' }}>
                📱 Escaneie com seu app
              </p>
              <button 
                onClick={generateQRCode}
                disabled={loading}
                style={{
                  background: `${theme.primary}20`,
                  border: `1px solid ${theme.primary}40`,
                  borderRadius: '6px',
                  padding: '8px 16px',
                  color: theme.text,
                  cursor: 'pointer',
                  fontSize: '13px',
                  opacity: loading ? 0.5 : 1
                }}
              >
                {loading ? '⏳ Gerando...' : '↻ Novo QR'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PixDonation
