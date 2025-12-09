import { MTG_GLOSSARY } from './mtgGlossary.js'
import translate from 'translate-google'

const MANA_PATTERN = /\{[^}]+\}/g

// Portado EXATAMENTE do script Python
export const translateCardText = async (text, cardName = null) => {
  if (!text) return ''

  // Protege símbolos de mana
  const mana = text.match(MANA_PATTERN) || []
  let safe = text.replace(MANA_PATTERN, '{{MANA}}')

  // Protege o nome da carta se fornecido
  if (cardName) {
    safe = safe.replace(cardName, '{{CARDNAME}}')
  }

  // Protege palavras-chave do glossário antes de traduzir
  const keywordsMap = {}
  const glossaryEntries = Object.entries(MTG_GLOSSARY)
  
  for (let i = 0; i < glossaryEntries.length; i++) {
    const [en, pt] = glossaryEntries[i]
    const placeholder = `{{KW${i}}}`
    const escapedEn = en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`\\b${escapedEn}\\b`, 'gi')
    safe = safe.replace(regex, placeholder)
    keywordsMap[placeholder] = pt
  }

  // Traduz com Google Translate
  let translated = safe
  try {
    translated = await translate(safe, { from: 'en', to: 'pt' })
  } catch (error) {
    translated = text
  }

  // Restaura símbolos de mana
  for (const s of mana) {
    translated = translated.replace('{{MANA}}', s)
  }

  // Restaura palavras-chave com tradução correta
  for (const [placeholder, ptWord] of Object.entries(keywordsMap)) {
    translated = translated.replace(new RegExp(placeholder, 'g'), ptWord)
  }

  // Restaura nome da carta
  if (cardName) {
    translated = translated.replace('{{CARDNAME}}', cardName)
  }

  // Capitaliza apenas a primeira letra
  if (translated) {
    translated = translated[0].toUpperCase() + translated.slice(1)
  }

  return translated
}

// Export com nome em PT-BR
export const traduzirTexto = translateCardText
