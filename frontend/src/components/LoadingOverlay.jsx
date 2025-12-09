import { themes } from '../utils/themes'

function LoadingOverlay({ current, total, percentage, message, currentTheme = 'dark' }) {
  const theme = themes[currentTheme]
  const radius = 90
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="loading-overlay" style={{ background: theme.loadingBg || 'rgba(0, 0, 0, 0.9)' }}>
      <div className="loading-container">
        {/* Círculo de progresso */}
        <div style={{ position: 'relative', width: '200px', height: '200px' }}>
          <svg className="progress-ring" width="200" height="200">
            {/* Background circle */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Progress circle */}
            <circle
              cx="100"
              cy="100"
              r={radius}
              stroke="url(#gradient)"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{
                transition: 'stroke-dashoffset 0.5s ease',
                transform: 'rotate(-90deg)',
                transformOrigin: '50% 50%'
              }}
            />
            {/* Gradient definition */}
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={theme.primary} />
                <stop offset="100%" stopColor={theme.secondary} />
              </linearGradient>
            </defs>
          </svg>
          
          {/* Porcentagem no centro */}
          <div className="progress-text" style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.secondary} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            {percentage}%
          </div>
        </div>

        {/* Frase engraçada */}
        <p className="loading-message" style={{ color: theme.loadingColor || theme.primary }}>{message}</p>

        {/* Contador */}
        <p className="loading-counter">
          Processando: {current}/{total} cartas
        </p>
      </div>
    </div>
  )
}

export default LoadingOverlay
