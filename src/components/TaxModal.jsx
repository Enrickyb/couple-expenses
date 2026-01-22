import React, { useState } from 'react'
import './TaxModal.css'

const TaxModal = ({
  isOpen,
  onClose,
  entrada,
  formatCurrency,
  parseCurrency,
  onAddTaxToExpenses
}) => {
  const [prolaboreValor, setProlaboreValor] = useState('')

  // Limpa campos ao fechar
  React.useEffect(() => {
    if (!isOpen) {
      setProlaboreValor('')
    }
  }, [isOpen])

  const faturamento = entrada
  const valorFaturamento = faturamento?.valor || 0
  const valorProlabore = parseCurrency(prolaboreValor)

  // Calcula Fator R
  const fatorR = valorFaturamento > 0 ? (valorProlabore / valorFaturamento) * 100 : 0
  const usaAnexoIII = fatorR >= 28 // Se >= 28%, usa Anexo III (6%), senão Anexo V (15,5%)
  
  // Calcula DAS (Simples Nacional)
  const aliquotaSimples = usaAnexoIII ? 0.06 : 0.155 // 6% ou 15,5%
  const valorDAS = valorFaturamento * aliquotaSimples

  // DARF é sempre um valor fixo
  const valorDARF = 606.76

  // Total de impostos
  const totalImpostos = valorDAS + valorDARF
  const percentualTotal = valorFaturamento > 0 ? (totalImpostos / valorFaturamento) * 100 : 0

  if (!isOpen) return null

  const handleAddTax = () => {
    if (onAddTaxToExpenses) {
      onAddTaxToExpenses({
        DAS: valorDAS,
        DARF: valorDARF,
        total: totalImpostos
      })
      onClose()
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="tax-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="tax-modal-header">
          <h2>💰 Cálculo de Impostos</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <div className="tax-modal-body">
          <div className="tax-input-group">
            <label>Faturamento:</label>
            <div className="tax-value-display">
              <strong>{faturamento?.descricao || 'N/A'}</strong>
              <span className="tax-amount">R$ {formatCurrency(valorFaturamento)}</span>
            </div>
            <p className="tax-hint">Esta entrada será usada como base para cálculo dos impostos.</p>
          </div>

          <div className="tax-input-group">
            <label>Pró-labore (valor fixo):</label>
            <input
              type="text"
              value={prolaboreValor}
              onChange={(e) => setProlaboreValor(e.target.value)}
              placeholder="Digite o valor do pró-labore (ex: 5000,00)"
              className="tax-input"
            />
            {valorProlabore > 0 && (
              <p className="tax-hint">
                Valor informado: R$ {formatCurrency(valorProlabore)}
              </p>
            )}
          </div>

          {valorProlabore > 0 && (
            <div className="tax-calculations">
              <div className="tax-calculation-section">
                <h3>📊 Cálculos</h3>
                <div className="tax-calculation-item">
                  <span>Fator R:</span>
                  <span className={fatorR >= 28 ? 'positive' : 'negative'}>
                    {fatorR.toFixed(2)}% {fatorR >= 28 ? '(Anexo III - 6%)' : '(Anexo V - 15,5%)'}
                  </span>
                </div>
              </div>

              <div className="tax-calculation-section">
                <h3>💸 DAS - Simples Nacional</h3>
                <div className="tax-calculation-item">
                  <span>Alíquota:</span>
                  <span>{usaAnexoIII ? '6%' : '15,5%'}</span>
                </div>
                <div className="tax-calculation-item">
                  <span>Valor DAS:</span>
                  <span className="negative">R$ {formatCurrency(valorDAS)}</span>
                </div>
              </div>

              <div className="tax-calculation-section">
                <h3>📋 DARF</h3>
                <div className="tax-calculation-item total">
                  <span>Valor DARF (fixo):</span>
                  <span className="negative">R$ {formatCurrency(valorDARF)}</span>
                </div>
              </div>

              <div className="tax-total-section">
                <div className="tax-total-item">
                  <span>Total de Impostos:</span>
                  <span className="negative large">R$ {formatCurrency(totalImpostos)}</span>
                </div>
                <div className="tax-total-item">
                  <span>Percentual sobre Faturamento:</span>
                  <span className="negative">{percentualTotal.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          )}

          <div className="tax-modal-actions">
            <button className="tax-button cancel" onClick={onClose}>
              Cancelar
            </button>
            {valorProlabore > 0 && (
              <button className="tax-button add" onClick={handleAddTax}>
                Adicionar Impostos aos Gastos Fixos
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaxModal
