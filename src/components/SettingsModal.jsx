import React, { useState, useEffect } from 'react'
import './SettingsModal.css'

const SettingsModal = ({
  isOpen,
  onClose,
  settings,
  onSave
}) => {
  const [localSettings, setLocalSettings] = useState(settings)

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings)
    }
  }, [isOpen, settings])

  const handleChange = (key, value) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSave = () => {
    onSave(localSettings)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="settings-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="settings-modal-header">
          <h2>⚙️ Configurações</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="settings-modal-body">
          <div className="settings-section">
            <h3>👥 Personalização de Nomes</h3>
            <div className="settings-group">
              <label>
                Nome da Pessoa 1 (Homem):
                <input
                  type="text"
                  value={localSettings.person1Name || 'Homem'}
                  onChange={(e) => handleChange('person1Name', e.target.value)}
                  placeholder="Homem"
                />
              </label>
              <label>
                Nome da Pessoa 2 (Mulher):
                <input
                  type="text"
                  value={localSettings.person2Name || 'Mulher'}
                  onChange={(e) => handleChange('person2Name', e.target.value)}
                  placeholder="Mulher"
                />
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h3>💰 Funcionalidades</h3>
            <div className="settings-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={localSettings.enableTaxCalculation || false}
                  onChange={(e) => handleChange('enableTaxCalculation', e.target.checked)}
                />
                <span>Habilitar cálculo de impostos</span>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={localSettings.enableInvestments || true}
                  onChange={(e) => handleChange('enableInvestments', e.target.checked)}
                />
                <span>Habilitar seção de investimentos</span>
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h3>📊 Outras Configurações</h3>
            <div className="settings-group">
              <label>
                Moeda:
                <select
                  value={localSettings.currency || 'BRL'}
                  onChange={(e) => handleChange('currency', e.target.value)}
                >
                  <option value="BRL">R$ (Real Brasileiro)</option>
                  <option value="USD">$ (Dólar Americano)</option>
                  <option value="EUR">€ (Euro)</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="settings-modal-actions">
          <button className="settings-button cancel" onClick={onClose}>
            Cancelar
          </button>
          <button className="settings-button save" onClick={handleSave}>
            Salvar Configurações
          </button>
        </div>
      </div>
    </div>
  )
}

export default SettingsModal
