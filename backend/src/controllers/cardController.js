// ========================================
// CONTROLLER: Cartas
// Gerencia busca, tradução e renderização de cartas MTG
// ========================================

import { buscarCarta, buscarImpressoesCarta } from '../services/scryfallService.js'
import { traduzirTexto } from '../services/translationService.js'

// Tenta importar canvas (pode falhar se não estiver instalado)
let renderizarCarta = null
try {
  const renderizador = await import('../services/cardRenderer.js')
  renderizarCarta = renderizador.renderCard
  console.log('✓ Canvas disponível - Renderização habilitada')
} catch (erro) {
  console.log('⚠ Canvas não disponível - Renderização desabilitada')
  console.log('  Cartas mostrarão apenas a arte original')
}

// ========================================
// ENDPOINT: Buscar carta única
// GET /api/cards?name=...&translate=true
// ========================================
export const getCards = async (req, res) => {
  try {
    const { name: nome, translate: deveTraduzir } = req.query
    
    if (!nome) {
      return res.status(400).json({ error: 'Nome da carta é obrigatório' })
    }
    
    const carta = await buscarCarta(nome)
    if (!carta) {
      return res.status(404).json({ error: 'Carta não encontrada' })
    }

    // Traduz tipo e texto se solicitado
    if (deveTraduzir === 'true') {
      carta.typeLineTranslated = await traduzirTexto(carta.typeLine)
      carta.oracleTextTranslated = await traduzirTexto(carta.oracleText, carta.name)
    }
    
    res.json({ card: carta })
  } catch (erro) {
    res.status(500).json({ error: erro.message })
  }
}

// ========================================
// ENDPOINT: Renderizar carta customizada
// POST /api/cards/render
// ========================================
export const renderCardImage = async (req, res) => {
  try {
    const dadosCarta = req.body
    
    if (!dadosCarta || !dadosCarta.name) {
      return res.status(400).json({ error: 'Dados da carta são obrigatórios' })
    }
    
    const imagemBuffer = await renderizarCarta(dadosCarta)
    
    res.set('Content-Type', 'image/png')
    res.send(imagemBuffer)
  } catch (erro) {
    console.error('Erro ao renderizar carta:', erro)
    res.status(500).json({ error: erro.message })
  }
}

// Função auxiliar para delay (rate limit do Scryfall)
const aguardar = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// ========================================
// ENDPOINT: Buscar múltiplas cartas em lote
// POST /api/cards/batch
// ========================================
export const getMultipleCards = async (req, res) => {
  try {
    const { names: nomes, translate: deveTraduzir, translateName: deveTraduzirNome } = req.body
    
    if (!nomes || !Array.isArray(nomes)) {
      return res.status(400).json({ error: 'Lista de nomes é obrigatória' })
    }

    const resultados = []
    
    // Processa cada carta individualmente
    for (let i = 0; i < nomes.length; i++) {
      const nome = nomes[i]
      
      try {
        const carta = await buscarCarta(nome)
        
        // Traduz textos se solicitado
        if (carta && deveTraduzir) {
          carta.typeLineTranslated = await traduzirTexto(carta.typeLine)
          carta.oracleTextTranslated = await traduzirTexto(carta.oracleText, carta.name)
          
          if (deveTraduzirNome) {
            carta.nameTranslated = await traduzirTexto(carta.name)
          }
        }
        
        // Terrenos básicos usam imagem do Scryfall (não renderiza)
        const terrenosBasicos = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Planície', 'Ilha', 'Pântano', 'Montanha', 'Floresta']
        const ehTerrenoBasico = carta && terrenosBasicos.some(terreno => carta.name.includes(terreno))
        
        if (carta && ehTerrenoBasico) {
          // Usa imagem original do Scryfall
          carta.renderedImage = carta.imageUris?.normal || carta.imageUris?.large
        } else if (carta && renderizarCarta) {
          // Renderiza carta customizada com tradução
          try {
            const imagemBuffer = await renderizarCarta(carta)
            carta.renderedImage = `data:image/png;base64,${imagemBuffer.toString('base64')}`
          } catch (erroRender) {
            console.error('Erro ao renderizar carta:', erroRender.message)
          }
        }
        
        resultados.push({ name: nome, card: carta, success: !!carta })
      } catch (erro) {
        resultados.push({ name: nome, card: null, success: false, error: erro.message })
      }
      
      // Aguarda 100ms entre requisições (rate limit do Scryfall: 10 req/s)
      if (i < nomes.length - 1) {
        await aguardar(100)
      }
    }
    
    res.json({ cards: resultados })
  } catch (erro) {
    res.status(500).json({ error: erro.message })
  }
}

// ========================================
// ENDPOINT: Buscar todas as impressões de uma carta
// GET /api/cards/prints?name=...
// ========================================
export const getCardPrints = async (req, res) => {
  try {
    const { name: nome } = req.query
    
    if (!nome) {
      return res.status(400).json({ error: 'Nome da carta é obrigatório' })
    }
    
    const impressoes = await buscarImpressoesCarta(nome)
    res.json(impressoes)
  } catch (erro) {
    console.error('Erro ao buscar impressões:', erro)
    res.status(500).json({ error: 'Erro ao buscar impressões' })
  }
}
