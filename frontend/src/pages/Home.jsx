import { useState } from 'react'
import { searchCard } from '../services/api'
import useCardStore from '../hooks/useCardStore'
import CardGrid from '../components/CardGrid'
import LoadingOverlay from '../components/LoadingOverlay'
import PixDonation from '../components/PixDonation'
import ThemeSwitcher from '../components/ThemeSwitcher'
import { getRandomMessage } from '../utils/loadingMessages'
import { themes } from '../utils/themes'

function Home() {
  // ========================================
  // ESTADOS
  // ========================================
  const [listaCartas, setListaCartas] = useState('') // Lista de cartas digitadas pelo usuário
  const [erro, setErro] = useState('') // Mensagem de erro
  const [sucesso, setSucesso] = useState('') // Mensagem de sucesso
  const [traduzirNome, setTraduzirNome] = useState(false) // Opção de traduzir nome
  const [mostrarTooltip, setMostrarTooltip] = useState(false) // Tooltip de aviso
  const [carregandoPDF, setCarregandoPDF] = useState(false) // Loading do PDF
  const [temaAtual, setTemaAtual] = useState('dark') // Tema atual
  
  const tema = themes[temaAtual]
  window.currentTheme = temaAtual
  
  // Estado do progresso de carregamento
  const [progressoCarregamento, setProgressoCarregamento] = useState({
    carregando: false,
    atual: 0,
    total: 0,
    porcentagem: 0,
    mensagem: ''
  })
  
  const { cards: cartas, addCard: adicionarCarta } = useCardStore()

  // ========================================
  // FUNÇÃO: Baixar PDF
  // ========================================
  const baixarPDF = async () => {
    setCarregandoPDF(true)
    try {
      // Expande cartas baseado na quantidade (ex: 3x Sol Ring = 3 cartas no PDF)
      const cartasExpandidas = []
      cartas.forEach(carta => {
        const quantidade = carta.quantity || 1
        for (let i = 0; i < quantidade; i++) {
          cartasExpandidas.push(carta)
        }
      })

      const resposta = await fetch('http://localhost:5000/api/pdf/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cards: cartasExpandidas })
      })

      if (!resposta.ok) throw new Error('Erro ao gerar PDF')

      const blob = await resposta.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'cartas-mtg.pdf'
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (erro) {
      console.error('Erro ao baixar PDF:', erro)
      setErro('❌ Erro ao gerar PDF')
      setTimeout(() => setErro(''), 3000)
    } finally {
      setCarregandoPDF(false)
    }
  }

  // ========================================
  // FUNÇÃO: Buscar cartas em lote
  // ========================================
  const buscarCartas = async () => {
    const nomes = listaCartas.split('\n').filter(n => n.trim())
    if (nomes.length === 0) return

    setErro('')
    setSucesso('')

    // Inicia loading
    let mensagemAtual = getRandomMessage()
    setProgressoCarregamento({
      carregando: true,
      atual: 0,
      total: nomes.length,
      porcentagem: 0,
      mensagem: mensagemAtual
    })

    let contadorSucesso = 0
    let ultimaMudancaMensagem = 0

    try {
      // Processa uma carta por vez
      for (let i = 0; i < nomes.length; i++) {
        let linha = nomes[i].trim()
        
        // Extrai quantidade (formato: "3 Sol Ring" ou "Sol Ring")
        const match = linha.match(/^(\d+)\s+(.+)$/)
        const quantidade = match ? parseInt(match[1]) : 1
        const nome = match ? match[2] : linha
        
        try {
          const carta = await searchCard(nome, true, traduzirNome)
          
          if (carta) {
            // Adiciona a carta N vezes conforme quantidade
            for (let q = 0; q < quantidade; q++) {
              const copiaCarta = { ...carta, timestamp: Date.now() + i + q * 0.001 }
              adicionarCarta(copiaCarta)
            }
            contadorSucesso++
          }
        } catch (err) {
          console.error(`Erro ao processar ${nome}:`, err)
        }

        // Atualiza progresso
        const atual = i + 1
        const porcentagem = Math.round((atual / nomes.length) * 100)
        
        // Muda mensagem a cada 2 cartas
        if (atual % 2 === 0 && atual !== ultimaMudancaMensagem) {
          ultimaMudancaMensagem = atual
          mensagemAtual = getRandomMessage()
        }

        setProgressoCarregamento({
          carregando: true,
          atual,
          total: nomes.length,
          porcentagem,
          mensagem: mensagemAtual
        })

        // Delay para rate limit do Scryfall (100ms entre requisições)
        if (i < nomes.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100))
        }
      }

      setListaCartas('')
      setSucesso(`✅ ${contadorSucesso} carta(s) adicionada(s) com sucesso!`)
      setTimeout(() => setSucesso(''), 3000)
    } catch (err) {
      setErro('❌ Erro ao buscar cartas. Verifique sua conexão.')
      console.error('Erro no batch:', err)
    } finally {
      // Finaliza loading
      setProgressoCarregamento({ carregando: false, atual: 0, total: 0, porcentagem: 0, mensagem: '' })
    }
  }

  // ========================================
  // RENDER
  // ========================================
  return (
    <div style={{ 
      '--button-bg': tema.buttonBg,
      '--button-hover': tema.buttonHover,
      '--button-text-color': tema.buttonTextColor || '#fff',
      '--primary-shadow': `${tema.primary}50`,
      '--panel-bg': tema.panel,
      '--primary-color': tema.primary,
      '--input-bg': tema.inputBg || 'rgba(15, 15, 30, 0.6)',
      '--input-text': tema.inputText || '#fff',
      '--text': tema.text,
      '--card-overlay-bg': tema.cardOverlay || 'rgba(0, 0, 0, 0.3)',
      '--card-info-bg': tema.cardInfo || 'rgba(20, 20, 35, 0.95)',
      '--overlay-icon-color': tema.overlayIconColor || '#fff',
      '--overlay-icon-bg': tema.overlayIconBg || tema.primary,
      '--card-name-color': tema.cardName || tema.primary,
      '--modal-bg': tema.modalBg || 'rgba(30, 30, 50, 0.95)',
      '--modal-border': tema.modalBorder || `${tema.primary}50`,
      '--quantity-color': tema.quantityColor || tema.primary,
      '--warning-color': tema.warningColor || tema.primary
    }}>
      <ThemeSwitcher currentTheme={temaAtual} onThemeChange={setTemaAtual} />
      
      {/* Modal de carregamento do PDF */}
      {carregandoPDF && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>📝</div>
            <h3 style={{ marginBottom: '10px', color: 'var(--primary-color)' }}>Gerando PDF...</h3>
            <p>Montando {cartas.reduce((soma, c) => soma + (c.quantity || 1), 0)} carta(s) em páginas A4</p>
            <div className="spinner" style={{ marginTop: '20px' }}></div>
          </div>
        </div>
      )}

      {/* Overlay de carregamento */}
      {progressoCarregamento.carregando && (
        <LoadingOverlay
          current={progressoCarregamento.atual}
          total={progressoCarregamento.total}
          percentage={progressoCarregamento.porcentagem}
          message={progressoCarregamento.mensagem}
          currentTheme={temaAtual}
        />
      )}

      <div style={{ 
        minHeight: '100vh', 
        padding: '30px 15px', 
        position: 'relative', 
        background: tema.background
      }}>
      {/* Background decorativo */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 0
      }} />
      
      <div style={{ maxWidth: '1500px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Título */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ 
            fontSize: 'clamp(32px, 8vw, 48px)', 
            marginBottom: '12px', 
            color: tema.titleColor || tema.primary,
            fontWeight: '800',
            letterSpacing: '-1px'
          }}>
            MTG Tradutor
          </h1>
        </div>
        
        {/* Painéis principais */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))', 
          gap: '25px', 
          marginBottom: '40px' 
        }}>
          {/* Painel: Lista de Cartas */}
          <div className="panel">
            <h3 style={{ marginBottom: '20px', color: tema.primary, fontSize: '20px', fontWeight: '600' }}>📋 Lista de Cartas</h3>
            <textarea
              className="input-field"
              value={listaCartas || ''}
              onChange={(e) => setListaCartas(e.target.value)}
              placeholder="4 Lightning Bolt
1 Counterspell
1 Black Lotus
Sol Ring"
              rows="12"
              style={{ marginBottom: '15px', resize: 'vertical' }}
            />
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              marginBottom: '15px', 
              cursor: 'pointer',
              padding: '12px',
              background: `${tema.primary}20`,
              borderRadius: '8px',
              transition: 'all 0.3s ease'
            }}>
              <input
                type="checkbox"
                checked={traduzirNome}
                onChange={(e) => setTraduzirNome(e.target.checked)}
                style={{ 
                  marginRight: '12px', 
                  width: '20px', 
                  height: '20px', 
                  cursor: 'pointer',
                  accentColor: tema.primary
                }}
              />
              <span style={{ fontSize: '15px', fontWeight: '500', color: tema.text }}>Traduzir nome da carta</span>
              
              <div className="tooltip-container">
                <span 
                  className="info-icon"
                  onMouseEnter={() => setMostrarTooltip(true)}
                  onMouseLeave={() => setMostrarTooltip(false)}
                >
                  ⓘ
                </span>
                {mostrarTooltip && (
                  <div className="tooltip-popup">
                    <strong>⚠️ Atenção:</strong> As cartas de Magic já possuem nomes oficiais em português.
                    A tradução automática pode resultar em nomes inadequados e perder
                    muito do sentido original sem uma adaptação real do termo.
                  </div>
                )}
              </div>
            </label>
            <button className="btn-primary" onClick={buscarCartas}>
              🚀 Gerar Cartas
            </button>
          </div>

          {/* Painel: Doação PIX */}
          <PixDonation currentTheme={temaAtual} />
        </div>

        {/* Mensagem de erro */}
        {erro && (
          <div style={{ 
            background: 'rgba(231, 76, 60, 0.15)', 
            border: '1px solid rgba(231, 76, 60, 0.3)',
            borderRadius: '10px',
            padding: '16px',
            textAlign: 'center',
            marginBottom: '30px',
            color: '#e74c3c',
            fontSize: '15px',
            fontWeight: '500'
          }}>
            {erro}
          </div>
        )}

        {/* Mensagem de sucesso */}
        {sucesso && (
          <div style={{
            background: 'rgba(46, 204, 113, 0.15)',
            border: '1px solid rgba(46, 204, 113, 0.3)',
            borderRadius: '10px',
            padding: '16px',
            textAlign: 'center',
            marginBottom: '30px',
            color: '#2ecc71',
            fontSize: '15px',
            fontWeight: '500'
          }}>
            {sucesso}
          </div>
        )}

        {/* Lista de cartas geradas */}
        {cartas.length > 0 && (
          <div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '15px',
              marginBottom: '30px',
              padding: '20px',
              background: tema.card,
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <h2 style={{ color: tema.primary, fontSize: 'clamp(18px, 5vw, 24px)', fontWeight: '600' }}>
                🎴 Cartas Geradas
                <span style={{
                  marginLeft: '12px',
                  padding: '6px 14px',
                  background: `linear-gradient(135deg, ${tema.primary} 0%, ${tema.secondary} 100%)`,
                  borderRadius: '20px',
                  fontSize: 'clamp(14px, 4vw, 16px)',
                  fontWeight: '700',
                  color: tema.badgeTextColor || '#fff',
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)'
                }}>
                  {cartas.length}
                </span>
              </h2>
              <button
                className="btn-primary btn-pdf"
                onClick={baixarPDF}
              >
                📥 Baixar PDF
              </button>
            </div>
            <CardGrid cards={cartas} />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        marginTop: '80px',
        padding: '30px',
        color: '#666',
        fontSize: '14px',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <p>Feito com ❤️ para a comunidade MTG Brasil</p>
        <p style={{ marginTop: '8px', fontSize: '12px' }}>Não afiliado à Wizards of the Coast</p>
      </footer>
    </div>
    </div>
  )
}

export default Home
