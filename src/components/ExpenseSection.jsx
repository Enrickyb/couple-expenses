import React, { useState } from 'react'

const ExpenseSection = ({
  title,
  items,
  onAdd,
  onRemove,
  onUpdate,
  onDuplicate,
  total,
  totalLabel,
  formatCurrency,
  parseCurrency,
  allowFixed = false,
  onToggleFixed
}) => {
  // Estado local para valores sendo editados
  const [editingValues, setEditingValues] = useState({})

  const handleValueChange = (id, value) => {
    // Armazena o valor como texto durante a edição
    setEditingValues(prev => ({ ...prev, [id]: value }))
  }

  const handleValueBlur = (id) => {
    // Converte o valor digitado para número ao perder o foco
    const textValue = editingValues[id] || ''
    const numericValue = parseCurrency(textValue)
    onUpdate(id, 'valor', numericValue)
    // Remove do estado de edição
    setEditingValues(prev => {
      const newState = { ...prev }
      delete newState[id]
      return newState
    })
  }

  const handleValueFocus = (id, currentValue) => {
    // Quando foca, coloca o valor formatado no estado de edição
    if (currentValue && currentValue !== 0) {
      const formatted = typeof currentValue === 'number' 
        ? formatCurrency(currentValue) 
        : String(currentValue)
      setEditingValues(prev => ({ ...prev, [id]: formatted }))
    }
  }

  const displayValue = (id, valor) => {
    // Se está sendo editado, mostra o valor sendo digitado
    if (editingValues[id] !== undefined) {
      return editingValues[id]
    }
    // Caso contrário, formata o valor numérico
    if (valor === 0 || valor === '' || valor === null || valor === undefined) {
      return ''
    }
    return formatCurrency(valor)
  }

  return (
    <div className="expense-section">
      <div className="section-header">{title}</div>
      <table className="expense-table">
        <thead>
          <tr>
            <th style={{ width: allowFixed ? '40%' : '50%' }}>{title}</th>
            <th style={{ width: '25%' }}>Valor</th>
            {allowFixed && <th style={{ width: '12%' }}>Fixo</th>}
            <th style={{ width: allowFixed ? '23%' : '25%' }}></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={item.isFixed ? 'fixed-item' : ''}>
              <td>
                <input
                  type="text"
                  value={item.descricao || ''}
                  onChange={(e) => onUpdate(item.id, 'descricao', e.target.value)}
                  placeholder="Descrição"
                />
              </td>
              <td className="value-cell">
                <input
                  type="text"
                  className="value-input"
                  value={displayValue(item.id, item.valor)}
                  onChange={(e) => handleValueChange(item.id, e.target.value)}
                  onFocus={() => handleValueFocus(item.id, item.valor)}
                  onBlur={() => handleValueBlur(item.id)}
                  placeholder="0,00"
                />
              </td>
              {allowFixed && (
                <td className="fixed-cell">
                  <label className="fixed-checkbox">
                    <input
                      type="checkbox"
                      checked={item.isFixed || false}
                      onChange={(e) => onToggleFixed && onToggleFixed(item.id, e.target.checked)}
                    />
                    <span className="fixed-label">Fixo</span>
                  </label>
                </td>
              )}
              <td>
                <div className="action-buttons">
                  {onDuplicate && (
                    <button
                      className="duplicate-button"
                      onClick={() => onDuplicate(item.id)}
                      title="Duplicar este item"
                    >
                      📋
                    </button>
                  )}
                  <button
                    className="delete-button"
                    onClick={() => onRemove(item.id)}
                    title={item.isFixed ? 'Remover de todos os meses' : 'Remover'}
                  >
                    Remover
                  </button>
                </div>
              </td>
            </tr>
          ))}
          <tr className="total-row">
            <td>{totalLabel}</td>
            <td>R$ {formatCurrency(total)}</td>
            {allowFixed && <td></td>}
            <td></td>
          </tr>
        </tbody>
      </table>
      <button className="add-button" onClick={onAdd}>
        + Adicionar {title.toLowerCase()}
      </button>
    </div>
  )
}

export default ExpenseSection
