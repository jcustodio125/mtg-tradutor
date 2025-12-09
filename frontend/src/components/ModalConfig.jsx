function ModalConfig({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div>
      <h2>Configurações</h2>
      <button onClick={onClose}>Fechar</button>
    </div>
  )
}

export default ModalConfig
