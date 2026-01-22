import React, { useState } from 'react'

const CreditCardSection = ({
  items,
  onRemove,
  onDuplicate,
  formatCurrency,
  parseCurrency
}) => {
  const [editingValues, setEditingValues] = useState({})

  const handleValueChange = (id, value) => {
    setEditingValues(prev => ({ ...prev, [id]: value }))
  }

  const handleValueBlur = (id) => {
    const textValue = editingValues[id] || ''
    const numericValue = parseCurrency(textValue)
    // Não permitimos editar o valor da parcela diretamente aqui
    // Apenas removemos do estado de edição
    setEditingValues(prev => {
      const newState = { ...prev }
      delete newState[id]
      return newState
    })
  }

  const handleValueFocus = (id, currentValue) => {
    if (currentValue && currentValue !== 0) {
      const formatted = typeof currentValue === 'number' 
        ? formatCurrency(currentValue) 
        : String(currentValue)
      setEditingValues(prev => ({ ...prev, [id]: formatted }))
    }
  }

  const displayValue = (id, valor) => {
    if (editingValues[id] !== undefined) {
      return editingValues[id]
    }
    if (valor === 0 || valor === '' || valor === null || valor === undefined) {
      return ''
    }
    return formatCurrency(valor)
  }

  const getParcelaInfo = (item) => {
    if (item.parcelaAtual && item.totalParcelas) {
      return `${item.parcelaAtual}/${item.totalParcelas}`
    }
    return ''
  }

  const total = items.reduce((sum, item) => {
    const valor = typeof item.valor === 'string' ? parseCurrency(item.valor) : item.valor
    return sum + valor
  }, 0)

  return (
    <div className="expense-section credit-card-section">
      <div className="section-header credit-card-header">
        💳 Gastos no Cartão de Crédito
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <p>Nenhum gasto no cartão de crédito este mês.</p>
          <p className="empty-hint">Use o botão abaixo para adicionar gastos parcelados.</p>
        </div>
      ) : (
        <table className="expense-table">
          <thead>
            <tr>
              <th style={{ width: '40%' }}>Descrição</th>
              <th style={{ width: '12%' }}>Parcela</th>
              <th style={{ width: '20%' }}>Valor</th>
              <th style={{ width: '28%' }}></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className={item.parcelaAtual ? 'parcela-row' : ''}>
                <td>
                  <div className="item-descricao">
                    {item.descricao}
                    {item.valorTotal && item.totalParcelas && (
                      <span className="total-info">
                        (Total: R$ {formatCurrency(item.valorTotal)} em {item.totalParcelas}x)
                      </span>
                    )}
                  </div>
                </td>
                <td className="parcela-badge">
                  {getParcelaInfo(item) && (
                    <span className="badge">{getParcelaInfo(item)}</span>
                  )}
                </td>
                <td className="value-cell">
                  <span className="value-display">
                    R$ {displayValue(item.id, item.valor)}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    {onDuplicate && (
                      <button
                        className="duplicate-button"
                        onClick={() => onDuplicate(item.id)}
                        title="Duplicar esta parcela"
                      >
                        📋
                      </button>
                    )}
                    <button
                      className="delete-button"
                      onClick={() => onRemove(item.id)}
                      title="Remover esta parcela"
                    >
                      Remover
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            <tr className="total-row">
              <td colSpan="2">Total cartão de crédito</td>
              <td>R$ {formatCurrency(total)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  )
}

export default CreditCardSection
