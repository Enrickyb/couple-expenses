import React, { useState } from 'react'
import './CreditCardModal.css'

const CreditCardModal = ({ isOpen, onClose, onAdd, formatCurrency, parseCurrency, currentMonth }) => {
  const [descricao, setDescricao] = useState('')
  const [valorParcela, setValorParcela] = useState('')
  const [parcelas, setParcelas] = useState(1)
  const [parcelaInicial, setParcelaInicial] = useState(1)
  const [editingValor, setEditingValor] = useState(false)

  if (!isOpen) return null

  const handleValorChange = (value) => {
    setValorParcela(value)
    setEditingValor(true)
  }

  const handleValorBlur = () => {
    setEditingValor(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const valorParcelaNum = parseCurrency(valorParcela)
    const numParcelas = parseInt(parcelas)
    const numParcelaInicial = parseInt(parcelaInicial)
    
    if (valorParcelaNum > 0 && descricao.trim() && numParcelas > 0 && numParcelaInicial >= 1 && numParcelaInicial <= numParcelas) {
      // Calcula o valor total baseado no valor da parcela * número de parcelas
      const valorTotal = valorParcelaNum * numParcelas
      
      onAdd({
        descricao: descricao.trim(),
        valorTotal: valorTotal,
        parcelas: numParcelas,
        parcelaInicial: numParcelaInicial,
        valorParcela: valorParcelaNum
      })
      // Reset form
      setDescricao('')
      setValorParcela('')
      setParcelas(1)
      setParcelaInicial(1)
      onClose()
    }
  }

  // Calcula o valor total baseado no valor da parcela
  const valorTotalCalculado = valorParcela ? parseCurrency(valorParcela) * parcelas : 0

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Adicionar Gasto no Cartão de Crédito</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Descrição:</label>
            <input
              type="text"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Notebook, Viagem, etc."
              required
            />
          </div>
          <div className="form-group">
            <label>Valor da Parcela:</label>
            <input
              type="text"
              value={editingValor ? valorParcela : (valorParcela ? formatCurrency(parseCurrency(valorParcela)) : '')}
              onChange={(e) => handleValorChange(e.target.value)}
              onFocus={() => setEditingValor(true)}
              onBlur={handleValorBlur}
              placeholder="0,00"
              required
            />
            <small className="form-hint">
              Digite o valor que você paga por mês
            </small>
          </div>
          <div className="form-group">
            <label>Número de Parcelas:</label>
            <input
              type="number"
              min="1"
              max="24"
              value={parcelas}
              onChange={(e) => {
                const newParcelas = Math.max(1, parseInt(e.target.value) || 1)
                setParcelas(newParcelas)
                // Ajusta parcela inicial se necessário
                if (parcelaInicial > newParcelas) {
                  setParcelaInicial(newParcelas)
                }
              }}
              required
            />
          </div>
          <div className="form-group">
            <label>Começar na Parcela:</label>
            <input
              type="number"
              min="1"
              max={parcelas}
              value={parcelaInicial}
              onChange={(e) => setParcelaInicial(Math.max(1, Math.min(parcelas, parseInt(e.target.value) || 1)))}
              required
            />
            <small className="form-hint">
              Selecione em qual parcela você já está pagando (ex: se já pagou 2 parcelas, comece na 3ª)
            </small>
          </div>
          {valorParcela && parcelas > 0 && (
            <div className="parcela-preview">
              <strong>Valor Total:</strong> R$ {formatCurrency(valorTotalCalculado)}
              <br />
              <strong>Valor por Parcela:</strong> R$ {formatCurrency(parseCurrency(valorParcela))}
              <br />
              <small>
                Será dividido em {parcelas} {parcelas === 1 ? 'mês' : 'meses'} consecutivos
                {parcelaInicial > 1 && (
                  <span>, começando na {parcelaInicial}ª parcela</span>
                )}
              </small>
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="submit-button">
              Adicionar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreditCardModal
