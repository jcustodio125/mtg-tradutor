import { createCanvas, loadImage, registerFont } from 'canvas'
import path from 'path'
import { fileURLToPath } from 'url'
import axios from 'axios'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Registra fontes MTG
const fontsPath = path.join(__dirname, '../../assets/fonts')
try {
  registerFont(path.join(fontsPath, 'Beleren-Bold.ttf'), { family: 'Beleren', weight: 'bold' })
  registerFont(path.join(fontsPath, 'MPlantin.ttf'), { family: 'MPlantin' })
  registerFont(path.join(fontsPath, 'MPlantin-Bold.ttf'), { family: 'MPlantin', weight: 'bold' })
  registerFont(path.join(fontsPath, 'MPlantin-Italic.ttf'), { family: 'MPlantin', style: 'italic' })
} catch (e) {
  console.warn('Fontes MTG não encontradas, usando Arial')
}

// Configurações de layout (baseado no config.py)
const CONFIG = {
  WIDTH: 744,
  HEIGHT: 1039,
  
  MANA_COST_X: 660,
  MANA_COST_Y: 65,
  MANA_COST_SIZE: 27,
  MANA_COST_SPACING: 3,
  
  NAME_X: 60,
  NAME_Y: 60,
  
  ART_X: 58,
  ART_Y: 120,
  ART_WIDTH: 629,
  ART_HEIGHT: 459,
  
  TYPE_X: 70,
  TYPE_Y: 595,
  
  TEXT_X: 70,
  TEXT_Y: 660,
  TEXT_WIDTH: 605,
  
  POWER_X: 590,
  POWER_Y: 930,
  POWER_WIDTH: 105,
  POWER_HEIGHT: 50,
  
  FONT_SIZE_NAME: 32,
  FONT_SIZE_TYPE: 28,
  FONT_SIZE_TEXT: 30,
  FONT_SIZE_POWER: 32,
  
  SYMBOL_SIZE: 28
}

const COLOR_MAP = {
  W: 'W',
  U: 'U',
  B: 'B',
  R: 'R',
  G: 'G',
  C: 'A',
  M: 'M'
}

// Determina o frame baseado nas cores e tipo
function getFrameFilename(card) {
  const colors = card.colors || []
  const typeLine = (card.typeLine || '').toLowerCase()
  
  let colorCode = 'A'
  if (colors.length > 1) {
    colorCode = 'M'
  } else if (colors.length === 1) {
    colorCode = COLOR_MAP[colors[0]] || 'A'
  }
  
  const isCreature = typeLine.includes('creature')
  return `${colorCode}${isCreature ? 'C' : ''}.png`
}

// Carrega símbolo de mana
async function loadManaSymbol(symbol) {
  const clean = symbol.replace(/[{}]/g, '').replace('/', '')
  const paths = [
    path.join(__dirname, '../../assets/symbols', `${clean}.png`),
    path.join(__dirname, '../../assets/symbols/hybrid', `${clean}.png`),
    path.join(__dirname, '../../assets/symbols/phy', `${clean}.png`)
  ]
  
  for (const p of paths) {
    try {
      return await loadImage(p)
    } catch (e) {
      continue
    }
  }
  return null
}

// Desenha custo de mana
async function drawManaCost(ctx, manaCost) {
  if (!manaCost) return
  
  const symbols = manaCost.match(/\{[^}]+\}/g) || []
  let x = CONFIG.MANA_COST_X
  
  for (let i = symbols.length - 1; i >= 0; i--) {
    const symbol = symbols[i]
    const img = await loadManaSymbol(symbol)
    
    if (img) {
      ctx.drawImage(img, x, CONFIG.MANA_COST_Y, CONFIG.MANA_COST_SIZE, CONFIG.MANA_COST_SIZE)
      x -= CONFIG.MANA_COST_SIZE + CONFIG.MANA_COST_SPACING
    }
  }
}

// Quebra texto em linhas
function wrapText(ctx, text, maxWidth) {
  const lines = []
  const paragraphs = text.split('\n')
  
  for (const paragraph of paragraphs) {
    const words = paragraph.split(' ')
    let currentLine = ''
    
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word
      const metrics = ctx.measureText(testLine)
      
      if (metrics.width <= maxWidth) {
        currentLine = testLine
      } else {
        if (currentLine) lines.push(currentLine)
        currentLine = word
      }
    }
    if (currentLine) lines.push(currentLine)
  }
  
  return lines
}

// Desenha texto com símbolos de mana alinhados
async function drawTextWithSymbols(ctx, text, x, y, fontSize, maxWidth) {
  if (!text) return y
  
  ctx.font = `${fontSize}px MPlantin, Arial`
  ctx.fillStyle = '#000'
  ctx.textBaseline = 'middle'
  
  const lines = wrapText(ctx, text, maxWidth)
  let currentY = y
  
  for (const line of lines) {
    const parts = line.split(/(\{[^}]+\})/)
    let currentX = x
    const lineHeight = Math.max(fontSize, CONFIG.SYMBOL_SIZE)
    const textBaselineY = currentY + lineHeight / 2
    
    for (const part of parts) {
      if (part.match(/\{[^}]+\}/)) {
        // É um símbolo - alinha verticalmente com o texto
        const img = await loadManaSymbol(part)
        if (img) {
          const symbolY = textBaselineY - CONFIG.SYMBOL_SIZE / 2
          ctx.drawImage(img, currentX, symbolY, CONFIG.SYMBOL_SIZE, CONFIG.SYMBOL_SIZE)
          currentX += CONFIG.SYMBOL_SIZE + 2
        }
      } else if (part) {
        // É texto - desenha na baseline
        ctx.fillText(part, currentX, textBaselineY)
        currentX += ctx.measureText(part).width
      }
    }
    
    currentY += lineHeight + 4
  }
  
  ctx.textBaseline = 'alphabetic'
  return currentY
}

// Renderiza a carta completa
export async function renderCard(cardData) {
  const canvas = createCanvas(CONFIG.WIDTH, CONFIG.HEIGHT)
  const ctx = canvas.getContext('2d')
  
  // Carrega frame
  const frameFilename = getFrameFilename(cardData)
  const framePath = path.join(__dirname, '../../assets/frames', frameFilename)
  
  try {
    const frame = await loadImage(framePath)
    ctx.drawImage(frame, 0, 0, CONFIG.WIDTH, CONFIG.HEIGHT)
  } catch (e) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT)
  }
  
  // Desenha custo de mana
  await drawManaCost(ctx, cardData.manaCost)
  
  // Nome (usa traduzido se disponível)
  const displayName = cardData.nameTranslated || cardData.name
  ctx.font = `bold ${CONFIG.FONT_SIZE_NAME}px Beleren, Arial`
  ctx.fillStyle = '#000'
  ctx.fillText(displayName, CONFIG.NAME_X, CONFIG.NAME_Y + CONFIG.FONT_SIZE_NAME)
  
  // Arte
  if (cardData.artCrop) {
    try {
      const artResponse = await axios.get(cardData.artCrop, { responseType: 'arraybuffer' })
      const artBuffer = Buffer.from(artResponse.data)
      const art = await loadImage(artBuffer)
      
      const artRatio = art.width / art.height
      const targetRatio = CONFIG.ART_WIDTH / CONFIG.ART_HEIGHT
      
      let sx = 0, sy = 0, sw = art.width, sh = art.height
      
      if (artRatio > targetRatio) {
        sw = art.height * targetRatio
        sx = (art.width - sw) / 2
      } else {
        sh = art.width / targetRatio
        sy = (art.height - sh) / 2
      }
      
      ctx.drawImage(art, sx, sy, sw, sh, CONFIG.ART_X, CONFIG.ART_Y, CONFIG.ART_WIDTH, CONFIG.ART_HEIGHT)
    } catch (e) {
      console.error('Erro ao carregar arte:', e.message)
    }
  }
  
  // Tipo
  const displayType = cardData.typeLineTranslated || cardData.typeLine
  ctx.font = `bold ${CONFIG.FONT_SIZE_TYPE}px Beleren, Arial`
  ctx.fillText(displayType, CONFIG.TYPE_X, CONFIG.TYPE_Y + CONFIG.FONT_SIZE_TYPE)
  
  // Texto oracle
  const displayText = cardData.oracleTextTranslated || cardData.oracleText
  if (displayText) {
    await drawTextWithSymbols(ctx, displayText, CONFIG.TEXT_X, CONFIG.TEXT_Y + CONFIG.FONT_SIZE_TEXT, CONFIG.FONT_SIZE_TEXT, CONFIG.TEXT_WIDTH)
  }
  
  // Poder/Resistência
  if (cardData.power && cardData.toughness) {
    const pt = `${cardData.power}/${cardData.toughness}`
    ctx.font = `bold ${CONFIG.FONT_SIZE_POWER}px Beleren, Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(pt, CONFIG.POWER_X + CONFIG.POWER_WIDTH / 2, CONFIG.POWER_Y + CONFIG.POWER_HEIGHT / 2)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
  }
  
  return canvas.toBuffer('image/png')
}
