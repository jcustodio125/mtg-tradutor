import { useState } from 'react'
import { themes } from '../utils/themes'

function ThemeSwitcher({ currentTheme, onThemeChange }) {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 9000 }}>
      <button
        onClick={() => setShowMenu(!showMenu)}
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: themes[currentTheme].buttonBg,
          border: '3px solid rgba(255, 255, 255, 0.3)',
          cursor: 'pointer',
          fontSize: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 4px 15px ${themes[currentTheme].primary}66`,
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
      >
        🎨
      </button>

      {showMenu && (
        <div style={{
          position: 'absolute',
          top: '60px',
          right: '0',
          background: themes[currentTheme].modalBg || 'rgba(30, 30, 50, 0.95)',
          borderRadius: '12px',
          padding: '10px',
          minWidth: '180px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
          border: `1px solid ${themes[currentTheme].primary}30`,
          animation: 'fadeIn 0.3s ease'
        }}>
          {Object.entries(themes).map(([key, theme]) => (
            <button
              key={key}
              onClick={() => {
                onThemeChange(key)
                setShowMenu(false)
              }}
              style={{
                width: '100%',
                padding: '12px',
                background: currentTheme === key ? `${themes[currentTheme].primary}30` : 'transparent',
                border: currentTheme === key ? `1px solid ${themes[currentTheme].primary}` : '1px solid transparent',
                borderRadius: '8px',
                color: themes[currentTheme].text || '#fff',
                cursor: 'pointer',
                fontSize: '14px',
                textAlign: 'left',
                marginBottom: '5px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                if (currentTheme !== key) {
                  e.target.style.background = 'rgba(255, 255, 255, 0.1)'
                }
              }}
              onMouseLeave={(e) => {
                if (currentTheme !== key) {
                  e.target.style.background = 'transparent'
                }
              }}
            >
              {theme.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ThemeSwitcher
