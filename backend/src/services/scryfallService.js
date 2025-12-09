// ========================================
// SERVICE: Scryfall API
// Integração com a API oficial do Scryfall
// ========================================

import axios from 'axios'

const API_SCRYFALL = 'https://api.scryfall.com'

// ========================================
// Buscar carta por nome (fuzzy search)
// ========================================
export const buscarCarta = async (nome) => {
  try {
    // Terrenos básicos: busca versão PT-BR
    const terrenosBasicos = {
      'Plains': 'Planície',
      'Island': 'Ilha',
      'Swamp': 'Pântano',
      'Mountain': 'Montanha',
      'Forest': 'Floresta'
    }
    
    const nomeNormalizado = nome.trim()
    const nomePTBR = terrenosBasicos[nomeNormalizado] || nomeNormalizado
    
    // Busca com nome em PT-BR se for terreno básico
    const resposta = await axios.get(`${API_SCRYFALL}/cards/named`, {
      params: { fuzzy: nomePTBR, lang: 'pt' }
    })
    return normalizarCarta(resposta.data)
  } catch (erro) {
    // Se não encontrar em PT, tenta em inglês
    try {
      const resposta = await axios.get(`${API_SCRYFALL}/cards/named`, {
        params: { fuzzy: nome }
      })
      return normalizarCarta(resposta.data)
    } catch (erro2) {
      if (erro2.response?.status === 404) {
        return null
      }
      throw erro2
    }
  }
}

// ========================================
// Buscar todas as impressões de uma carta
// ========================================
export const buscarImpressoesCarta = async (nomeCarta) => {
  try {
    const resposta = await axios.get(`${API_SCRYFALL}/cards/search`, {
      params: { 
        q: `!"${nomeCarta}"`, // Busca exata
        unique: 'prints', // Todas as impressões
        order: 'released' // Ordenado por data de lançamento
      }
    })
    
    // Mapeia para formato simplificado
    return resposta.data.data.map(carta => ({
      id: carta.id,
      set: carta.set_name,
      artCrop: carta.image_uris?.art_crop || null,
      imageNormal: carta.image_uris?.normal || null
    }))
  } catch (erro) {
    console.error('Erro ao buscar impressões:', erro)
    return []
  }
}

// ========================================
// Normalizar dados da carta do Scryfall
// Converte snake_case para camelCase
// ========================================
const normalizarCarta = (carta) => {
  return {
    id: carta.id,
    name: carta.name,
    manaCost: carta.mana_cost || '',
    typeLine: carta.type_line || '',
    oracleText: carta.oracle_text || '',
    power: carta.power,
    toughness: carta.toughness,
    colors: carta.colors || [],
    imageUris: carta.image_uris || {},
    artCrop: carta.image_uris?.art_crop || null,
    set: carta.set_name
  }
}

// Mantém exports antigos para compatibilidade
export const searchCard = buscarCarta
export const getCardPrints = buscarImpressoesCarta
