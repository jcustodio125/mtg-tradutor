import CardPreview from './CardPreview'

function CardGrid({ cards }) {
  if (!cards || cards.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '60px 20px',
        color: '#666',
        fontSize: '16px'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎴</div>
        <p>Nenhuma carta adicionada ainda</p>
        <p style={{ fontSize: '14px', marginTop: '8px' }}>Adicione cartas usando o formulário acima</p>
      </div>
    )
  }

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', 
      gap: '28px',
      padding: '20px 0'
    }}>
      {cards.map((card, index) => (
        <CardPreview key={`${card.id}-${card.timestamp || index}`} card={card} />
      ))}
    </div>
  )
}

export default CardGrid
