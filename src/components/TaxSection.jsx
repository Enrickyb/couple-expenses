import React, { useState, useEffect } from 'react'

const TaxSection = ({
  entradas,
  formatCurrency,
  onAddTaxToExpenses
}) => {
  const [faturamentoId, setFaturamentoId] = useState('')

  // Encontra a entrada selecionada para faturamento
  const faturamento = entradas.find(e => e.id === parseInt(faturamentoId))
  const valorFaturamento = faturamento?.valor || 0
  
  // Pró-labore é sempre fixo em R$ 4.200,00
  const valorProlabore = 4200

  // Calcula Fator R
  const fatorR = valorFaturamento > 0 ? (valorProlabore / valorFaturamento) * 100 : 0
  const usaAnexoIII = fatorR >= 28 // Se >= 28%, usa Anexo III (6%), senão Anexo V (15,5%)
  
  // Calcula DAS (Simples Nacional)
  const aliquotaSimples = usaAnexoIII ? 0.06 : 0.155 // 6% ou 15,5%
  const valorDAS = valorFaturamento * aliquotaSimples

  // DARF é sempre fixo em R$ 606,76
  const valorDARF = 606.76

  // Total de impostos
  const totalImpostos = valorDAS + valorDARF
  const percentualTotal = valorFaturamento > 0 ? (totalImpostos / valorFaturamento) * 100 : 0

  const handleAddTaxes = () => {
    if (!faturamentoId || valorFaturamento === 0) {
      alert('Selecione o faturamento para calcular os impostos')
      return
    }

    onAddTaxToExpenses({
      DAS: valorDAS,
      DARF: valorDARF,
      total: totalImpostos
    })
  }

  return (
    <div className="expense-section tax-section">
      <div className="section-header tax-header">
        📊 Cálculo de Impostos (ME)
      </div>
      <div className="tax-content">
        <div className="tax-selection">
          <div className="form-group">
            <label>Faturamento (Notas Fiscais):</label>
            <select
              value={faturamentoId}
              onChange={(e) => setFaturamentoId(e.target.value)}
              className="entry-select"
            >
              <option value="">Selecione a entrada de faturamento...</option>
              {entradas.map((entrada) => (
                <option key={entrada.id} value={entrada.id}>
                  {entrada.descricao || 'Sem descrição'} - R$ {formatCurrency(entrada.valor || 0)}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Pró-labore:</label>
            <div className="tax-value-display">
              <strong>R$ 4.200,00</strong>
              <span className="tax-hint-small">(Valor fixo)</span>
            </div>
          </div>
        </div>

        {faturamentoId && valorFaturamento > 0 && (
          <div className="tax-calculation">
            <div className="tax-info-box">
              <h4>📋 Informações do Cálculo</h4>
              <div className="tax-row">
                <span className="tax-label">Faturamento:</span>
                <span className="tax-value">R$ {formatCurrency(valorFaturamento)}</span>
              </div>
              <div className="tax-row">
                <span className="tax-label">Pró-labore:</span>
                <span className="tax-value">R$ {formatCurrency(valorProlabore)}</span>
              </div>
              <div className="tax-row">
                <span className="tax-label">Fator R:</span>
                <span className={`tax-value ${fatorR >= 28 ? 'positive' : 'negative'}`}>
                  {fatorR.toFixed(1)}% {fatorR >= 28 ? '✅ (Anexo III - 6%)' : '⚠️ (Anexo V - 15,5%)'}
                </span>
              </div>
              {fatorR < 28 && (
                <div className="tax-warning">
                  ⚠️ <strong>Atenção!</strong> Seu Fator R está abaixo de 28%. 
                  Considere aumentar o pró-labore para manter o imposto em 6% (Anexo III).
                  Pró-labore sugerido: R$ {formatCurrency(valorFaturamento * 0.28)}
                </div>
              )}
            </div>

            <div className="tax-breakdown">
              <h4>💰 DAS (Simples Nacional)</h4>
              <div className="tax-row">
                <span className="tax-label">Anexo:</span>
                <span className="tax-value">{usaAnexoIII ? 'III (6%)' : 'V (15,5%)'}</span>
              </div>
              <div className="tax-row">
                <span className="tax-label">Alíquota:</span>
                <span className="tax-value">{(aliquotaSimples * 100).toFixed(1)}%</span>
              </div>
              <div className="tax-row tax-total">
                <span className="tax-label">💳 DAS a pagar:</span>
                <span className="tax-value">R$ {formatCurrency(valorDAS)}</span>
              </div>
            </div>

            <div className="tax-breakdown">
              <h4>💼 DARF</h4>
              <div className="tax-row tax-total">
                <span className="tax-label">💳 DARF a pagar:</span>
                <span className="tax-value">R$ {formatCurrency(valorDARF)}</span>
              </div>
              <div className="tax-info">
                ℹ️ DARF fixo de R$ {formatCurrency(valorDARF)} (baseado em pró-labore de R$ 4.200,00).
              </div>
            </div>

            <div className="tax-summary">
              <div className="tax-row tax-total">
                <span className="tax-label">📊 Total de Impostos:</span>
                <span className="tax-value">R$ {formatCurrency(totalImpostos)}</span>
              </div>
              <div className="tax-row">
                <span className="tax-label">Percentual sobre faturamento:</span>
                <span className="tax-value">{percentualTotal.toFixed(2)}%</span>
              </div>
            </div>

            <button 
              className="add-tax-button" 
              onClick={handleAddTaxes}
            >
              ➕ Adicionar Impostos aos Gastos Fixos
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default TaxSection
