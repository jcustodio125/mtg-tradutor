function Loading({ message = 'Carregando...' }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px',
      gap: '20px'
    }}>
      <div style={{
        width: '50px',
        height: '50px',
        border: '4px solid rgba(243, 156, 18, 0.2)',
        borderTop: '4px solid #f39c12',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }} />
      <p style={{ color: '#aaa', fontSize: '15px' }}>{message}</p>
    </div>
  )
}

export default Loading
