import { create } from 'zustand'

const useCardStore = create((set) => ({
  cards: [],
  addCard: (card) => set((state) => {
    // Verifica se carta já existe pelo ID
    const existingIndex = state.cards.findIndex(c => c.id === card.id)
    if (existingIndex >= 0) {
      // Incrementa quantidade se já existe
      const updated = [...state.cards]
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: (updated[existingIndex].quantity || 1) + 1
      }
      return { cards: updated }
    }
    // Adiciona nova carta com quantidade 1
    return { cards: [...state.cards, { ...card, quantity: 1 }] }
  }),
  removeCard: (id, timestamp) => set((state) => ({ 
    cards: state.cards.filter(c => !(c.id === id && c.timestamp === timestamp)) 
  })),
  updateQuantity: (id, timestamp, delta) => set((state) => {
    const updated = state.cards.map(c => {
      if (c.id === id && c.timestamp === timestamp) {
        const newQty = Math.max(1, (c.quantity || 1) + delta)
        return { ...c, quantity: newQty }
      }
      return c
    })
    return { cards: updated }
  }),
  updateCardFontSizes: (id, timestamp, fontSizes) => set((state) => {
    const updated = state.cards.map(c => {
      if (c.id === id && c.timestamp === timestamp) {
        return { ...c, fontSizes }
      }
      return c
    })
    return { cards: updated }
  }),
  updateCard: (id, timestamp, updates) => set((state) => {
    const updated = state.cards.map(c => {
      if (c.id === id && c.timestamp === timestamp) {
        return { ...c, ...updates }
      }
      return c
    })
    return { cards: updated }
  }),
  clearCards: () => set({ cards: [] })
}))

export default useCardStore
