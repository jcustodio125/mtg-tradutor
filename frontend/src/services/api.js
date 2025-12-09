import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
})

export const searchCard = async (name, translate = true, translateName = false) => {
  const response = await api.post('/cards/batch', { 
    names: [name],
    translate,
    translateName
  })
  const result = response.data.cards[0]
  return result?.success ? result.card : null
}

export const searchMultipleCards = async (names, translate = true, translateName = false) => {
  const response = await api.post('/cards/batch', { 
    names,
    translate,
    translateName
  })
  return response.data.cards
}

export default api
