import React, { useState, useEffect, useRef } from 'react'
import ExpenseSection from './components/ExpenseSection'
import CreditCardSection from './components/CreditCardSection'
import CreditCardModal from './components/CreditCardModal'
import TaxSection from './components/TaxSection'
import SettingsModal from './components/SettingsModal'
import ConfirmModal from './components/ConfirmModal'
import { saveMonthData, loadAllData, subscribeToAllData } from './services/firebaseService'
import { isFirebaseConfigured } from './config/firebase'
import './App.css'

const formatCurrency = (value) => {
  return value.toFixed(2).replace('.', ',')
}

const parseCurrency = (value) => {
  if (!value || value === '') return 0
  let cleaned = String(value).trim().replace(/[^\d,.-]/g, '')
  if (cleaned.includes(',')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.')
  }
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? 0 : parsed
}

const getMonthKey = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

const addMonths = (date, months) => {
  const newDate = new Date(date)
  newDate.setMonth(newDate.getMonth() + months)
  return newDate
}

// Verifica se Firebase está configurado
const USE_FIREBASE = isFirebaseConfigured()

// Migra estrutura antiga (sem pessoa) para nova estrutura (com pessoa)
const migrateToCoupleStructure = (oldData) => {
  const newData = {}
  Object.keys(oldData).forEach(monthKey => {
    const monthData = oldData[monthKey]
    // Se já tem estrutura de pessoa, mantém
    if (monthData.homem || monthData.mulher) {
      newData[monthKey] = monthData
    } else {
      // Migra dados antigos para o homem
      newData[monthKey] = {
        homem: {
          entradas: monthData.entradas || [],
          gastosFixos: monthData.gastosFixos || [],
          gastosNaoFixos: monthData.gastosNaoFixos || [],
          gastosNaoFixosRecorrentes: monthData.gastosNaoFixosRecorrentes || [],
          cartaoCredito: monthData.cartaoCredito || []
        },
        mulher: {
          entradas: [],
          gastosFixos: [],
          gastosNaoFixos: [],
          gastosNaoFixosRecorrentes: [],
          cartaoCredito: []
        }
      }
    }
  })
  return newData
}

function App() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, onConfirm: null, title: '', message: '' })
  const [activePerson, setActivePerson] = useState('homem') // 'homem', 'mulher', 'conjunto'
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('expenseData')
    if (saved) {
      const parsed = JSON.parse(saved)
      return migrateToCoupleStructure(parsed)
    }
    return {}
  })
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('appSettings')
    if (saved) {
      return JSON.parse(saved)
    }
    return {
      person1Name: 'Homem',
      person2Name: 'Mulher',
      enableTaxCalculation: true,
      enableInvestments: true,
      currency: 'BRL'
    }
  })
  const [isLoading, setIsLoading] = useState(USE_FIREBASE)
  const [syncStatus, setSyncStatus] = useState('local')
  const isInitialLoad = useRef(true)
  const unsubscribeRef = useRef(null)

  const monthKey = getMonthKey(currentDate)

  // Carrega dados do Firebase na inicialização
  useEffect(() => {
    if (USE_FIREBASE && isInitialLoad.current) {
      isInitialLoad.current = false
      loadAllData().then(firebaseData => {
        if (firebaseData && Object.keys(firebaseData).length > 0) {
          // Normaliza e migra os dados
          const normalizedData = migrateToCoupleStructure(firebaseData)
          Object.keys(normalizedData).forEach(key => {
            const monthData = normalizedData[key]
            if (monthData.homem) {
              normalizedData[key] = {
                homem: {
                  entradas: Array.isArray(monthData.homem.entradas) ? monthData.homem.entradas : [],
                  gastosFixos: Array.isArray(monthData.homem.gastosFixos) ? monthData.homem.gastosFixos : [],
                  gastosNaoFixos: Array.isArray(monthData.homem.gastosNaoFixos) ? monthData.homem.gastosNaoFixos : [],
                  gastosNaoFixosRecorrentes: Array.isArray(monthData.homem.gastosNaoFixosRecorrentes) ? monthData.homem.gastosNaoFixosRecorrentes : [],
                  cartaoCredito: Array.isArray(monthData.homem.cartaoCredito) ? monthData.homem.cartaoCredito : []
                },
                mulher: {
                  entradas: Array.isArray(monthData.mulher?.entradas) ? monthData.mulher.entradas : [],
                  gastosFixos: Array.isArray(monthData.mulher?.gastosFixos) ? monthData.mulher.gastosFixos : [],
                  gastosNaoFixos: Array.isArray(monthData.mulher?.gastosNaoFixos) ? monthData.mulher.gastosNaoFixos : [],
                  gastosNaoFixosRecorrentes: Array.isArray(monthData.mulher?.gastosNaoFixosRecorrentes) ? monthData.mulher.gastosNaoFixosRecorrentes : [],
                  cartaoCredito: Array.isArray(monthData.mulher?.cartaoCredito) ? monthData.mulher.cartaoCredito : []
                }
              }
            }
          })
          setData(normalizedData)
          localStorage.setItem('expenseData', JSON.stringify(normalizedData))
        }
        setIsLoading(false)
        setSyncStatus('online')
      }).catch(error => {
        console.error('Erro ao carregar do Firebase:', error)
        setIsLoading(false)
        setSyncStatus('offline')
      })

      // Escuta mudanças em tempo real
      unsubscribeRef.current = subscribeToAllData((firebaseData) => {
        const normalizedData = migrateToCoupleStructure(firebaseData)
        setData(normalizedData)
        localStorage.setItem('expenseData', JSON.stringify(normalizedData))
        setSyncStatus('online')
      })
    } else {
      setIsLoading(false)
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
      }
    }
  }, [])

  // Salva no localStorage sempre (fallback)
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('expenseData', JSON.stringify(data))
    }
  }, [data, isLoading])

  // Expõe activePerson globalmente para o TaxModal
  useEffect(() => {
    window.activePerson = activePerson
    return () => {
      delete window.activePerson
    }
  }, [activePerson])

  // Salva configurações no localStorage
  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings))
  }, [settings])

  // Função para salvar configurações
  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings)
  }

  // Salva no Firebase quando há mudanças
  const syncToFirebase = async (key, monthData) => {
    if (USE_FIREBASE && !isLoading) {
      try {
        await saveMonthData(key, monthData)
        setSyncStatus('online')
      } catch (error) {
        console.error('Erro ao sincronizar com Firebase:', error)
        setSyncStatus('offline')
      }
    }
  }


  const getMonthData = (key, person = null) => {
    if (!data[key]) {
      data[key] = {
        homem: {
          entradas: [],
          gastosFixos: [],
          gastosNaoFixos: [],
          gastosNaoFixosRecorrentes: [],
          cartaoCredito: [],
          investimentos: []
        },
        mulher: {
          entradas: [],
          gastosFixos: [],
          gastosNaoFixos: [],
          gastosNaoFixosRecorrentes: [],
          cartaoCredito: [],
          investimentos: []
        }
      }
    }
    
    const personKey = person || activePerson
    
    // Se for conjunto, retorna dados combinados
    if (personKey === 'conjunto') {
      const homem = data[key].homem || {}
      const mulher = data[key].mulher || {}
      return {
        entradas: [...(homem.entradas || []), ...(mulher.entradas || [])],
        gastosFixos: [...(homem.gastosFixos || []), ...(mulher.gastosFixos || [])],
        gastosNaoFixos: [...(homem.gastosNaoFixos || []), ...(mulher.gastosNaoFixos || [])],
        gastosNaoFixosRecorrentes: [...(homem.gastosNaoFixosRecorrentes || []), ...(mulher.gastosNaoFixosRecorrentes || [])],
        cartaoCredito: [...(homem.cartaoCredito || []), ...(mulher.cartaoCredito || [])]
      }
    }
    
    // Retorna dados da pessoa específica
    const personData = data[key][personKey] || {}
    return {
      entradas: personData.entradas || [],
      gastosFixos: personData.gastosFixos || [],
      gastosNaoFixos: personData.gastosNaoFixos || [],
      gastosNaoFixosRecorrentes: personData.gastosNaoFixosRecorrentes || [],
      cartaoCredito: personData.cartaoCredito || [],
      investimentos: personData.investimentos || []
    }
  }

  const updateData = (key, section, newItems, person = null) => {
    const personKey = person || activePerson
    
    // Se for conjunto, não permite edição direta
    if (personKey === 'conjunto') {
      alert('Para editar, selecione uma pessoa específica (Homem ou Mulher)')
      return
    }
    
    setData(prev => {
      const monthData = prev[key] || {
        homem: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [], investimentos: [] },
        mulher: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [], investimentos: [] }
      }
      
      const updatedPersonData = {
        ...monthData[personKey],
        [section]: newItems
      }
      
      const updatedMonthData = {
        ...monthData,
        [personKey]: updatedPersonData
      }
      
      const newData = {
        ...prev,
        [key]: updatedMonthData
      }
      
      // Sincroniza com Firebase
      syncToFirebase(key, updatedMonthData)
      
      return newData
    })
  }

  const addItem = (section) => {
    const monthData = getMonthData(monthKey, activePerson)
    const newItem = { id: Date.now(), descricao: '', valor: 0 }
    updateData(monthKey, section, [...monthData[section], newItem], activePerson)
  }

  const duplicateItem = (section, id) => {
    const monthData = getMonthData(monthKey, activePerson)
    const itemToDuplicate = monthData[section].find(item => item.id === id)
    
    if (itemToDuplicate) {
      const duplicatedItem = {
        ...itemToDuplicate,
        id: Date.now(), // Novo ID único
        isFixed: false, // Remove o flag de fixo ao duplicar
        fixedId: undefined, // Remove o fixedId ao duplicar
        mesOrigem: undefined // Remove o mesOrigem ao duplicar
      }
      updateData(monthKey, section, [...monthData[section], duplicatedItem], activePerson)
    }
  }

  const removeItem = (section, id) => {
    const monthData = getMonthData(monthKey, activePerson)
    updateData(monthKey, section, monthData[section].filter(item => item.id !== id), activePerson)
  }

  const removeCreditCardItem = (id) => {
    const monthData = getMonthData(monthKey, activePerson)
    const item = monthData.cartaoCredito.find(i => i.id === id)
    
    if (item && item.parentId) {
      updateData(monthKey, 'cartaoCredito', monthData.cartaoCredito.filter(i => i.id !== id), activePerson)
    } else {
      updateData(monthKey, 'cartaoCredito', monthData.cartaoCredito.filter(i => i.id !== id), activePerson)
    }
  }

  const duplicateCreditCardItem = (id) => {
    const monthData = getMonthData(monthKey, activePerson)
    const itemToDuplicate = monthData.cartaoCredito.find(i => i.id === id)
    
    if (itemToDuplicate) {
      const duplicatedItem = {
        ...itemToDuplicate,
        id: Date.now(), // Novo ID único
        parentId: undefined, // Remove o parentId para não vincular às parcelas originais
        mesInicial: monthKey // Atualiza o mês inicial
      }
      updateData(monthKey, 'cartaoCredito', [...monthData.cartaoCredito, duplicatedItem], activePerson)
    }
  }

  const updateItem = (section, id, field, value) => {
    const monthData = getMonthData(monthKey, activePerson)
    const item = monthData[section].find(i => i.id === id)
    
    // Se o item é fixo e está sendo editado, atualiza apenas nos meses futuros
    if (item && item.isFixed && item.fixedId) {
      updateFixedItemFromCurrentMonth(section, item.fixedId, field, value, monthKey, activePerson)
    } else {
      // Atualização normal apenas no mês atual
      updateData(monthKey, section, monthData[section].map(item => 
        item.id === id ? { ...item, [field]: value } : item
      ), activePerson)
    }
  }

  // Cria itens fixos nos próximos meses
  const createFixedItemsInFutureMonths = (section, item, fixedId, person = null) => {
    const personKey = person || activePerson
    if (personKey === 'conjunto') return
    
    const updates = {}
    
    // Cria cópias para os próximos 12 meses
    for (let i = 1; i <= 12; i++) {
      const targetDate = addMonths(currentDate, i)
      const targetKey = getMonthKey(targetDate)
      const targetMonthData = getMonthData(targetKey, personKey)
      
      // Verifica se já existe um item fixo com esse fixedId neste mês
      const existingFixedItem = targetMonthData[section]?.find(
        item => item.fixedId === fixedId
      )
      
      if (!existingFixedItem) {
        const fixedItem = {
          ...item,
          id: Date.now() + i, // ID único para cada mês
          fixedId: fixedId,
          isFixed: true,
          mesOrigem: monthKey
        }
        
        setData(prev => {
          const monthData = prev[targetKey] || {
            homem: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] },
            mulher: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
          }
          
          const personData = monthData[personKey] || { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
          const updatedPersonData = {
            ...personData,
            [section]: [...(personData[section] || []), fixedItem]
          }
          
          return {
            ...prev,
            [targetKey]: {
              ...monthData,
              [personKey]: updatedPersonData
            }
          }
        })
        
        // Sincroniza com Firebase
        const monthDataForSync = data[targetKey] || {
          homem: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] },
          mulher: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
        }
        const personDataForSync = monthDataForSync[personKey] || { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
        const updatedPersonDataForSync = {
          ...personDataForSync,
          [section]: [...(personDataForSync[section] || []), fixedItem]
        }
        syncToFirebase(targetKey, {
          ...monthDataForSync,
          [personKey]: updatedPersonDataForSync
        })
      }
    }
  }

  // Compara duas chaves de mês (formato: YYYY-MM)
  const compareMonthKeys = (key1, key2) => {
    const [year1, month1] = key1.split('-').map(Number)
    const [year2, month2] = key2.split('-').map(Number)
    
    if (year1 !== year2) {
      return year1 - year2
    }
    return month1 - month2
  }

  // Atualiza um item fixo apenas a partir do mês atual (mantém meses anteriores inalterados)
  const updateFixedItemFromCurrentMonth = (section, fixedId, field, value, fromMonthKey, person = null) => {
    const personKey = person || activePerson
    if (personKey === 'conjunto') return
    
    const allMonthKeys = Object.keys(data)
    
    allMonthKeys.forEach(key => {
      // Apenas atualiza meses iguais ou posteriores ao mês atual
      if (compareMonthKeys(key, fromMonthKey) >= 0) {
        setData(prev => {
          const monthData = prev[key] || {
            homem: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] },
            mulher: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
          }
          
          const personData = monthData[personKey] || { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
          const items = personData[section] || []
          const hasFixedItem = items.some(item => item.fixedId === fixedId)
          
          if (hasFixedItem) {
            const updatedItems = items.map(item => 
              item.fixedId === fixedId ? { ...item, [field]: value } : item
            )
            const updatedPersonData = {
              ...personData,
              [section]: updatedItems
            }
            
            const newData = {
              ...prev,
              [key]: {
                ...monthData,
                [personKey]: updatedPersonData
              }
            }
            
            // Sincroniza com Firebase
            syncToFirebase(key, {
              ...monthData,
              [personKey]: updatedPersonData
            })
            
            return newData
          }
          return prev
        })
      }
    })
  }

  // Remove item fixo de todos os meses
  const removeFixedItemFromAllMonths = (section, fixedId, person = null) => {
    const personKey = person || activePerson
    if (personKey === 'conjunto') return
    
    const allMonthKeys = Object.keys(data)
    
    allMonthKeys.forEach(key => {
      setData(prev => {
        const monthData = prev[key] || {
          homem: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] },
          mulher: { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
        }
        
        const personData = monthData[personKey] || { entradas: [], gastosFixos: [], gastosNaoFixos: [], gastosNaoFixosRecorrentes: [], cartaoCredito: [] }
        const items = personData[section] || []
        const hasFixedItem = items.some(item => item.fixedId === fixedId)
        
        if (hasFixedItem) {
          const filteredItems = items.filter(item => item.fixedId !== fixedId)
          const updatedPersonData = {
            ...personData,
            [section]: filteredItems
          }
          
          const newData = {
            ...prev,
            [key]: {
              ...monthData,
              [personKey]: updatedPersonData
            }
          }
          
          // Sincroniza com Firebase
          syncToFirebase(key, {
            ...monthData,
            [personKey]: updatedPersonData
          })
          
          return newData
        }
        return prev
      })
    })
  }

  // Alterna entre fixo e não fixo
  const toggleFixedItem = (section, id, isFixed) => {
    const monthData = getMonthData(monthKey, activePerson)
    const item = monthData[section].find(i => i.id === id)
    
    if (!item) return
    
    if (isFixed) {
      // Marca como fixo
      const fixedId = item.fixedId || Date.now()
      const updatedItem = {
        ...item,
        isFixed: true,
        fixedId: fixedId,
        mesOrigem: monthKey
      }
      
      // Atualiza o item no mês atual
      updateData(monthKey, section, monthData[section].map(i => 
        i.id === id ? updatedItem : i
      ), activePerson)
      
      // Cria cópias nos próximos meses
      createFixedItemsInFutureMonths(section, updatedItem, fixedId, activePerson)
    } else {
      // Remove fixo
      if (item.fixedId) {
        // Remove de todos os meses
        removeFixedItemFromAllMonths(section, item.fixedId, activePerson)
      } else {
        // Apenas remove o flag do item atual
        updateData(monthKey, section, monthData[section].map(i => 
          i.id === id ? { ...i, isFixed: false, fixedId: undefined } : i
        ), activePerson)
      }
    }
  }

  // Remove item (considera se é fixo) com confirmação
  const removeItemWithFixedCheck = (section, id) => {
    const monthData = getMonthData(monthKey, activePerson)
    const item = monthData[section].find(i => i.id === id)
    
    const itemName = item?.descricao || 'este item'
    const isFixed = item && item.isFixed && item.fixedId
    
    setConfirmModal({
      isOpen: true,
      title: 'Confirmar Remoção',
      message: isFixed 
        ? `Tem certeza que deseja remover "${itemName}" de TODOS os meses? Esta ação não pode ser desfeita.`
        : `Tem certeza que deseja remover "${itemName}"?`,
      onConfirm: () => {
        if (isFixed) {
          removeFixedItemFromAllMonths(section, item.fixedId, activePerson)
        } else {
          removeItem(section, id)
        }
        setConfirmModal({ isOpen: false, onConfirm: null, title: '', message: '' })
      }
    })
  }

  // Remove item do cartão com confirmação
  const removeCreditCardItemWithConfirm = (id) => {
    const monthData = getMonthData(monthKey, activePerson)
    const item = monthData.cartaoCredito.find(i => i.id === id)
    const itemName = item?.descricao || 'esta parcela'
    
    setConfirmModal({
      isOpen: true,
      title: 'Confirmar Remoção',
      message: `Tem certeza que deseja remover "${itemName}"?`,
      onConfirm: () => {
        removeCreditCardItem(id)
        setConfirmModal({ isOpen: false, onConfirm: null, title: '', message: '' })
      }
    })
  }

  const addCreditCardExpense = ({ descricao, valorTotal, parcelas, parcelaInicial, valorParcela }) => {
    const parentId = Date.now()
    const baseDescricao = descricao
    const inicioParcela = parcelaInicial || 1
    
    const parcelasRestantes = parcelas - inicioParcela + 1
    
    for (let i = 0; i < parcelasRestantes; i++) {
      const parcelaNumero = inicioParcela + i
      const targetDate = addMonths(currentDate, i)
      const targetKey = getMonthKey(targetDate)
      
      const targetMonthData = getMonthData(targetKey, activePerson)
      const currentCartaoCredito = Array.isArray(targetMonthData.cartaoCredito) 
        ? targetMonthData.cartaoCredito 
        : []
      
      const parcelaItem = {
        id: parentId + parcelaNumero,
        parentId: parentId,
        descricao: baseDescricao,
        valor: valorParcela,
        valorTotal: valorTotal,
        totalParcelas: parcelas,
        parcelaAtual: parcelaNumero,
        mesInicial: monthKey
      }
      
      updateData(targetKey, 'cartaoCredito', [...currentCartaoCredito, parcelaItem], activePerson)
    }
  }

  const calculateTotal = (items) => {
    return items.reduce((sum, item) => {
      const valor = typeof item.valor === 'string' ? parseCurrency(item.valor) : item.valor
      return sum + valor
    }, 0)
  }

  const changeMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() + direction)
      return newDate
    })
  }

  // Exporta todos os dados para CSV
  const exportToCSV = () => {
    const csvRows = []
    
    // Cabeçalho
    csvRows.push('Mês,Pessoa,Tipo,Categoria,Descrição,Valor,É Fixo,Parcela Atual,Total Parcelas,Valor Total,ID,Parent ID')
    
    // Itera por todos os meses
    Object.keys(data).sort().forEach(monthKey => {
      const monthData = data[monthKey]
      
      // Processa homem e mulher
      ['homem', 'mulher'].forEach(person => {
        const personData = monthData[person] || {}
        
        // Entradas
        if (personData.entradas) {
          personData.entradas.forEach(item => {
            csvRows.push([
              monthKey,
              person === 'homem' ? 'Homem' : 'Mulher',
              'Entrada',
              'Entradas',
              `"${(item.descricao || '').replace(/"/g, '""')}"`,
              item.valor || 0,
              item.isFixed ? 'Sim' : 'Não',
              '',
              '',
              '',
              item.id,
              item.fixedId || ''
            ].join(','))
          })
        }
        
        // Gastos Fixos
        if (personData.gastosFixos) {
          personData.gastosFixos.forEach(item => {
            csvRows.push([
              monthKey,
              person === 'homem' ? 'Homem' : 'Mulher',
              'Gasto',
              'Gastos Fixos',
              `"${(item.descricao || '').replace(/"/g, '""')}"`,
              item.valor || 0,
              'Sim',
              '',
              '',
              '',
              item.id,
              item.fixedId || ''
            ].join(','))
          })
        }
        
        // Gastos Não Fixos
        if (personData.gastosNaoFixos) {
          personData.gastosNaoFixos.forEach(item => {
            csvRows.push([
              monthKey,
              person === 'homem' ? 'Homem' : 'Mulher',
              'Gasto',
              'Gastos Não Fixos',
              `"${(item.descricao || '').replace(/"/g, '""')}"`,
              item.valor || 0,
              'Não',
              '',
              '',
              '',
              item.id,
              ''
            ].join(','))
          })
        }
        
        // Gastos Não Fixos Recorrentes
        if (personData.gastosNaoFixosRecorrentes) {
          personData.gastosNaoFixosRecorrentes.forEach(item => {
            csvRows.push([
              monthKey,
              person === 'homem' ? 'Homem' : 'Mulher',
              'Gasto',
              'Gastos Não Fixos Recorrentes',
              `"${(item.descricao || '').replace(/"/g, '""')}"`,
              item.valor || 0,
              'Não',
              '',
              '',
              '',
              item.id,
              ''
            ].join(','))
          })
        }
        
        // Cartão de Crédito
        if (personData.cartaoCredito) {
          personData.cartaoCredito.forEach(item => {
            csvRows.push([
              monthKey,
              person === 'homem' ? 'Homem' : 'Mulher',
              'Gasto',
              'Cartão de Crédito',
              `"${(item.descricao || '').replace(/"/g, '""')}"`,
              item.valor || 0,
              'Não',
              item.parcelaAtual || '',
              item.totalParcelas || '',
              item.valorTotal || '',
              item.id,
              item.parentId || ''
            ].join(','))
          })
        }
      })
    })
    
    // Cria o arquivo CSV
    const csvContent = csvRows.join('\n')
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `controle-gastos-backup-${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Importa dados de CSV
  const importFromCSV = (file) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const text = e.target.result
        const lines = text.split('\n').filter(line => line.trim())
        
        if (lines.length < 2) {
          alert('Arquivo CSV inválido ou vazio')
          return
        }
        
          // Pula o cabeçalho
          const dataLines = lines.slice(1)
          const importedData = {}
          
          dataLines.forEach(line => {
            // Parse CSV considerando aspas
            const values = []
            let current = ''
            let inQuotes = false
            
            for (let i = 0; i < line.length; i++) {
              const char = line[i]
              if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                  current += '"'
                  i++
                } else {
                  inQuotes = !inQuotes
                }
              } else if (char === ',' && !inQuotes) {
                values.push(current)
                current = ''
              } else {
                current += char
              }
            }
            values.push(current)
            
            if (values.length >= 6) {
              const [monthKey, pessoa, tipo, categoria, descricao, valor, isFixed, parcelaAtual, totalParcelas, valorTotal, id, parentId] = values
              
              if (!importedData[monthKey]) {
                importedData[monthKey] = {
                  homem: {
                    entradas: [],
                    gastosFixos: [],
                    gastosNaoFixos: [],
                    gastosNaoFixosRecorrentes: [],
                    cartaoCredito: []
                  },
                  mulher: {
                    entradas: [],
                    gastosFixos: [],
                    gastosNaoFixos: [],
                    gastosNaoFixosRecorrentes: [],
                    cartaoCredito: []
                  }
                }
              }
              
              const personKey = pessoa && pessoa.toLowerCase().includes('mulher') ? 'mulher' : 'homem'
              
              const item = {
                id: id ? parseInt(id) : Date.now() + Math.random(),
                descricao: descricao.replace(/""/g, '"'),
                valor: parseFloat(valor.replace(',', '.')) || 0,
                isFixed: isFixed === 'Sim',
                fixedId: parentId ? parseInt(parentId) : undefined,
                parcelaAtual: parcelaAtual ? parseInt(parcelaAtual) : undefined,
                totalParcelas: totalParcelas ? parseInt(totalParcelas) : undefined,
                valorTotal: valorTotal ? parseFloat(valorTotal.replace(',', '.')) : undefined,
                parentId: parentId ? parseInt(parentId) : undefined
              }
              
              // Adiciona na categoria correta
              if (categoria === 'Entradas') {
                importedData[monthKey][personKey].entradas.push(item)
              } else if (categoria === 'Gastos Fixos') {
                importedData[monthKey][personKey].gastosFixos.push(item)
              } else if (categoria === 'Gastos Não Fixos') {
                importedData[monthKey][personKey].gastosNaoFixos.push(item)
              } else if (categoria === 'Gastos Não Fixos Recorrentes') {
                importedData[monthKey][personKey].gastosNaoFixosRecorrentes.push(item)
              } else if (categoria === 'Cartão de Crédito') {
                importedData[monthKey][personKey].cartaoCredito.push(item)
              }
            } else if (values.length >= 5) {
              // Compatibilidade com CSV antigo (sem coluna Pessoa)
              const [monthKey, tipo, categoria, descricao, valor, isFixed, parcelaAtual, totalParcelas, valorTotal, id, parentId] = values
              
              if (!importedData[monthKey]) {
                importedData[monthKey] = {
                  homem: {
                    entradas: [],
                    gastosFixos: [],
                    gastosNaoFixos: [],
                    gastosNaoFixosRecorrentes: [],
                    cartaoCredito: []
                  },
                  mulher: {
                    entradas: [],
                    gastosFixos: [],
                    gastosNaoFixos: [],
                    gastosNaoFixosRecorrentes: [],
                    cartaoCredito: []
                  }
                }
              }
              
              // Migra para homem (dados antigos)
              const item = {
                id: id ? parseInt(id) : Date.now() + Math.random(),
                descricao: descricao.replace(/""/g, '"'),
                valor: parseFloat(valor.replace(',', '.')) || 0,
                isFixed: isFixed === 'Sim',
                fixedId: parentId ? parseInt(parentId) : undefined,
                parcelaAtual: parcelaAtual ? parseInt(parcelaAtual) : undefined,
                totalParcelas: totalParcelas ? parseInt(totalParcelas) : undefined,
                valorTotal: valorTotal ? parseFloat(valorTotal.replace(',', '.')) : undefined,
                parentId: parentId ? parseInt(parentId) : undefined
              }
              
              if (categoria === 'Entradas') {
                importedData[monthKey].homem.entradas.push(item)
              } else if (categoria === 'Gastos Fixos') {
                importedData[monthKey].homem.gastosFixos.push(item)
              } else if (categoria === 'Gastos Não Fixos') {
                importedData[monthKey].homem.gastosNaoFixos.push(item)
              } else if (categoria === 'Gastos Não Fixos Recorrentes') {
                importedData[monthKey].homem.gastosNaoFixosRecorrentes.push(item)
              } else if (categoria === 'Cartão de Crédito') {
                importedData[monthKey].homem.cartaoCredito.push(item)
              }
            }
          })
        
        // Confirma antes de importar
        setConfirmModal({
          isOpen: true,
          title: 'Confirmar Importação',
          message: `Tem certeza que deseja importar os dados do CSV? Isso irá substituir todos os dados atuais.`,
          onConfirm: () => {
            setData(importedData)
            localStorage.setItem('expenseData', JSON.stringify(importedData))
            // Sincroniza com Firebase se configurado
            Object.keys(importedData).forEach(key => {
              syncToFirebase(key, importedData[key])
            })
            setConfirmModal({ isOpen: false, onConfirm: null, title: '', message: '' })
            alert('Dados importados com sucesso!')
          }
        })
      } catch (error) {
        console.error('Erro ao importar CSV:', error)
        alert('Erro ao importar arquivo CSV. Verifique se o formato está correto.')
      }
    }
    
    reader.readAsText(file, 'UTF-8')
  }

  const handleFileImport = (e) => {
    const file = e.target.files[0]
    if (file) {
      importFromCSV(file)
    }
    // Reset input
    e.target.value = ''
  }

  const monthData = getMonthData(monthKey, activePerson)
  const monthDataHomem = getMonthData(monthKey, 'homem')
  const monthDataMulher = getMonthData(monthKey, 'mulher')
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ]
  const currentMonthName = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`

  const totalEntradas = calculateTotal(monthData.entradas)
  const totalFixos = calculateTotal(monthData.gastosFixos)
  const totalNaoFixos = calculateTotal(monthData.gastosNaoFixos)
  const totalNaoFixosRecorrentes = calculateTotal(monthData.gastosNaoFixosRecorrentes)
  const totalCartao = calculateTotal(monthData.cartaoCredito || [])
  const totalInvestimentos = calculateTotal(monthData.investimentos || [])
  const totalGastos = totalFixos + totalNaoFixos + totalNaoFixosRecorrentes + totalCartao
  const saldo = totalEntradas - totalGastos - totalInvestimentos

  // Totais para resumo conjunto
  const totalEntradasHomem = calculateTotal(monthDataHomem.entradas)
  const totalEntradasMulher = calculateTotal(monthDataMulher.entradas)
  const totalEntradasConjunto = totalEntradasHomem + totalEntradasMulher
  const totalGastosHomem = calculateTotal(monthDataHomem.gastosFixos) + 
                           calculateTotal(monthDataHomem.gastosNaoFixos) + 
                           calculateTotal(monthDataHomem.gastosNaoFixosRecorrentes) + 
                           calculateTotal(monthDataHomem.cartaoCredito || [])
  const totalGastosMulher = calculateTotal(monthDataMulher.gastosFixos) + 
                            calculateTotal(monthDataMulher.gastosNaoFixos) + 
                            calculateTotal(monthDataMulher.gastosNaoFixosRecorrentes) + 
                            calculateTotal(monthDataMulher.cartaoCredito || [])
  const totalGastosConjunto = totalGastosHomem + totalGastosMulher
  const saldoConjunto = totalEntradasConjunto - totalGastosConjunto

  if (isLoading) {
    return (
      <div className="app-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando seus dados...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>💰 Controle de Gastos</h1>
        <p className="subtitle">Gerencie suas finanças pessoais de forma simples e eficiente</p>
        <div className="header-actions">
          {USE_FIREBASE && (
            <div className="sync-status">
              <span className={`sync-indicator ${syncStatus}`}>
                {syncStatus === 'online' ? '🟢 Sincronizado' : syncStatus === 'offline' ? '🔴 Offline' : '🟡 Local'}
              </span>
            </div>
          )}
          <button 
            className="settings-button-header" 
            onClick={() => setIsSettingsModalOpen(true)}
            title="Configurações"
          >
            ⚙️ Configurações
          </button>
          <div className="backup-actions">
            <button className="export-button" onClick={exportToCSV} title="Exportar todos os dados para CSV">
              📥 Exportar CSV
            </button>
            <label className="import-button" title="Importar dados de CSV">
              📤 Importar CSV
              <input
                type="file"
                accept=".csv"
                onChange={handleFileImport}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
      </header>

      <div className="month-selector">
        <button className="nav-button" onClick={() => changeMonth(-1)}>
          ← Mês Anterior
        </button>
        <h2 className="month-title">{currentMonthName}</h2>
        <button className="nav-button" onClick={() => changeMonth(1)}>
          Próximo Mês →
        </button>
      </div>

      <div className="person-selector">
        <button 
          className={`person-button ${activePerson === 'homem' ? 'active' : ''}`}
          onClick={() => setActivePerson('homem')}
        >
          👨 {settings.person1Name || 'Homem'}
        </button>
        <button 
          className={`person-button ${activePerson === 'mulher' ? 'active' : ''}`}
          onClick={() => setActivePerson('mulher')}
        >
          👩 {settings.person2Name || 'Mulher'}
        </button>
        <button 
          className={`person-button ${activePerson === 'conjunto' ? 'active' : ''}`}
          onClick={() => setActivePerson('conjunto')}
        >
          👫 Conjunto
        </button>
      </div>

      {activePerson !== 'conjunto' ? (
        <>
          <ExpenseSection
            title={`💰 Entradas ${activePerson === 'homem' ? `(${settings.person1Name || 'Homem'})` : `(${settings.person2Name || 'Mulher'})`}`}
            items={monthData.entradas}
            onAdd={() => addItem('entradas')}
            onRemove={(id) => removeItemWithFixedCheck('entradas', id)}
            onDuplicate={(id) => duplicateItem('entradas', id)}
            onUpdate={(id, field, value) => updateItem('entradas', id, field, value)}
            onToggleFixed={(id, isFixed) => toggleFixedItem('entradas', id, isFixed)}
            total={totalEntradas}
            totalLabel="Total entradas"
            formatCurrency={formatCurrency}
            parseCurrency={parseCurrency}
            allowFixed={true}
          />

          {settings.enableTaxCalculation && monthData.entradas && monthData.entradas.length >= 2 && (
            <TaxSection
              entradas={monthData.entradas}
              formatCurrency={formatCurrency}
              onAddTaxToExpenses={({ DAS, DARF, total }) => {
                const monthData = getMonthData(monthKey, activePerson)
                const timestamp = Date.now()
                
                const dasItem = {
                  id: timestamp,
                  descricao: 'DAS - Simples Nacional',
                  valor: DAS,
                  isFixed: true,
                  fixedId: timestamp,
                  isAutoCalculated: true
                }
                
                const darfItem = {
                  id: timestamp + 1,
                  descricao: 'DARF - INSS + IRRF (Pró-labore)',
                  valor: DARF,
                  isFixed: true,
                  fixedId: timestamp + 1,
                  isAutoCalculated: true
                }
                
                updateData(monthKey, 'gastosFixos', [
                  ...monthData.gastosFixos,
                  dasItem,
                  darfItem
                ], activePerson)
                
                createFixedItemsInFutureMonths('gastosFixos', dasItem, dasItem.fixedId, activePerson)
                createFixedItemsInFutureMonths('gastosFixos', darfItem, darfItem.fixedId, activePerson)
              }}
            />
          )}
        </>
      ) : (
        <div className="conjunto-view">
          <div className="conjunto-section">
            <h3>👨 Homem</h3>
            <div className="conjunto-summary">
              <div className="conjunto-item">
                <span>Entradas:</span>
                <span className="positive">R$ {formatCurrency(totalEntradasHomem)}</span>
              </div>
              <div className="conjunto-item">
                <span>Gastos:</span>
                <span className="negative">R$ {formatCurrency(totalGastosHomem)}</span>
              </div>
              <div className="conjunto-item">
                <span>Saldo:</span>
                <span className={totalEntradasHomem - totalGastosHomem >= 0 ? 'positive' : 'negative'}>
                  R$ {formatCurrency(totalEntradasHomem - totalGastosHomem)}
                </span>
              </div>
            </div>
          </div>
          <div className="conjunto-section">
            <h3>👩 Mulher</h3>
            <div className="conjunto-summary">
              <div className="conjunto-item">
                <span>Entradas:</span>
                <span className="positive">R$ {formatCurrency(totalEntradasMulher)}</span>
              </div>
              <div className="conjunto-item">
                <span>Gastos:</span>
                <span className="negative">R$ {formatCurrency(totalGastosMulher)}</span>
              </div>
              <div className="conjunto-item">
                <span>Saldo:</span>
                <span className={totalEntradasMulher - totalGastosMulher >= 0 ? 'positive' : 'negative'}>
                  R$ {formatCurrency(totalEntradasMulher - totalGastosMulher)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}


      {activePerson !== 'conjunto' && (
        <>
          <CreditCardSection
            items={monthData.cartaoCredito || []}
            onRemove={removeCreditCardItemWithConfirm}
            onDuplicate={duplicateCreditCardItem}
            formatCurrency={formatCurrency}
            parseCurrency={parseCurrency}
          />

          <div className="section-actions">
            <button className="add-credit-card-button" onClick={() => setIsModalOpen(true)}>
              💳 {monthData.cartaoCredito && monthData.cartaoCredito.length > 0 
                ? 'Adicionar Novo Gasto no Cartão' 
                : 'Adicionar Gasto no Cartão de Crédito'}
            </button>
          </div>

          <ExpenseSection
            title="🏠 Gastos (fixos)"
            items={monthData.gastosFixos}
            onAdd={() => {
              const monthData = getMonthData(monthKey, activePerson)
              const newItem = { 
                id: Date.now(), 
                descricao: '', 
                valor: 0,
                isFixed: true,
                fixedId: Date.now()
              }
              updateData(monthKey, 'gastosFixos', [...monthData.gastosFixos, newItem], activePerson)
              createFixedItemsInFutureMonths('gastosFixos', newItem, newItem.fixedId, activePerson)
            }}
            onRemove={(id) => removeItemWithFixedCheck('gastosFixos', id)}
            onDuplicate={(id) => duplicateItem('gastosFixos', id)}
            onUpdate={(id, field, value) => updateItem('gastosFixos', id, field, value)}
            total={totalFixos}
            totalLabel="Total fixos"
            formatCurrency={formatCurrency}
            parseCurrency={parseCurrency}
            allowFixed={false}
          />

          <ExpenseSection
            title="🛒 Gastos (não fixos)"
            items={monthData.gastosNaoFixos}
            onAdd={() => addItem('gastosNaoFixos')}
            onRemove={(id) => {
              const item = monthData.gastosNaoFixos.find(i => i.id === id)
              const itemName = item?.descricao || 'este item'
              setConfirmModal({
                isOpen: true,
                title: 'Confirmar Remoção',
                message: `Tem certeza que deseja remover "${itemName}"?`,
                onConfirm: () => {
                  removeItem('gastosNaoFixos', id)
                  setConfirmModal({ isOpen: false, onConfirm: null, title: '', message: '' })
                }
              })
            }}
            onDuplicate={(id) => duplicateItem('gastosNaoFixos', id)}
            onUpdate={(id, field, value) => updateItem('gastosNaoFixos', id, field, value)}
            total={totalNaoFixos}
            totalLabel="Total nao fixos"
            formatCurrency={formatCurrency}
            parseCurrency={parseCurrency}
          />

          <ExpenseSection
            title="🔄 Gastos (não fixos e recorrentes)"
            items={monthData.gastosNaoFixosRecorrentes}
            onAdd={() => addItem('gastosNaoFixosRecorrentes')}
            onRemove={(id) => {
              const item = monthData.gastosNaoFixosRecorrentes.find(i => i.id === id)
              const itemName = item?.descricao || 'este item'
              setConfirmModal({
                isOpen: true,
                title: 'Confirmar Remoção',
                message: `Tem certeza que deseja remover "${itemName}"?`,
                onConfirm: () => {
                  removeItem('gastosNaoFixosRecorrentes', id)
                  setConfirmModal({ isOpen: false, onConfirm: null, title: '', message: '' })
                }
              })
            }}
            onDuplicate={(id) => duplicateItem('gastosNaoFixosRecorrentes', id)}
            onUpdate={(id, field, value) => updateItem('gastosNaoFixosRecorrentes', id, field, value)}
            total={totalNaoFixosRecorrentes}
            totalLabel="Total nao fixos recorrentes"
            formatCurrency={formatCurrency}
            parseCurrency={parseCurrency}
          />

          {settings.enableInvestments && (
            <ExpenseSection
              title="📈 Investimentos"
              items={monthData.investimentos || []}
              onAdd={() => addItem('investimentos')}
              onRemove={(id) => {
                const item = (monthData.investimentos || []).find(i => i.id === id)
                const itemName = item?.descricao || 'este item'
                setConfirmModal({
                  isOpen: true,
                  title: 'Confirmar Remoção',
                  message: `Tem certeza que deseja remover "${itemName}"?`,
                  onConfirm: () => {
                    removeItem('investimentos', id)
                    setConfirmModal({ isOpen: false, onConfirm: null, title: '', message: '' })
                  }
                })
              }}
              onDuplicate={(id) => duplicateItem('investimentos', id)}
              onUpdate={(id, field, value) => updateItem('investimentos', id, field, value)}
              total={totalInvestimentos}
              totalLabel="Total investimentos"
              formatCurrency={formatCurrency}
              parseCurrency={parseCurrency}
            />
          )}
        </>
      )}

      <div className="summary-section">
        <h3>📊 Resumo {activePerson === 'conjunto' ? 'Conjunto' : activePerson === 'homem' ? 'do Homem' : 'da Mulher'}</h3>
        <div className="summary-grid">
          {activePerson === 'conjunto' ? (
            <>
              <div className="summary-item entrada">
                <span className="summary-label">Entradas (Homem):</span>
                <span className="summary-value positive">R$ {formatCurrency(totalEntradasHomem)}</span>
              </div>
              <div className="summary-item entrada">
                <span className="summary-label">Entradas (Mulher):</span>
                <span className="summary-value positive">R$ {formatCurrency(totalEntradasMulher)}</span>
              </div>
              <div className="summary-item entrada">
                <span className="summary-label">Total Entradas:</span>
                <span className="summary-value positive">R$ {formatCurrency(totalEntradasConjunto)}</span>
              </div>
              <div className="summary-item gasto">
                <span className="summary-label">Gastos (Homem):</span>
                <span className="summary-value negative">R$ {formatCurrency(totalGastosHomem)}</span>
              </div>
              <div className="summary-item gasto">
                <span className="summary-label">Gastos (Mulher):</span>
                <span className="summary-value negative">R$ {formatCurrency(totalGastosMulher)}</span>
              </div>
              <div className="summary-item gasto">
                <span className="summary-label">Total Gastos:</span>
                <span className="summary-value negative">R$ {formatCurrency(totalGastosConjunto)}</span>
              </div>
              <div className="summary-item total">
                <span className="summary-label">Saldo Conjunto:</span>
                <span className={`summary-value ${saldoConjunto >= 0 ? 'positive' : 'negative'}`}>
                  R$ {formatCurrency(saldoConjunto)}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="summary-item entrada">
                <span className="summary-label">Total Entradas:</span>
                <span className="summary-value positive">R$ {formatCurrency(totalEntradas)}</span>
              </div>
              <div className="summary-item gasto">
                <span className="summary-label">Total Gastos:</span>
                <span className="summary-value negative">R$ {formatCurrency(totalGastos)}</span>
              </div>
              {totalCartao > 0 && (
                <div className="summary-item cartao">
                  <span className="summary-label">Cartão de Crédito:</span>
                  <span className="summary-value negative">R$ {formatCurrency(totalCartao)}</span>
                </div>
              )}
              {settings.enableInvestments && totalInvestimentos > 0 && (
                <div className="summary-item investimento">
                  <span className="summary-label">Investimentos:</span>
                  <span className="summary-value" style={{ color: '#17a2b8' }}>R$ {formatCurrency(totalInvestimentos)}</span>
                </div>
              )}
              <div className="summary-item total">
                <span className="summary-label">Saldo do Mês:</span>
                <span className={`summary-value ${saldo >= 0 ? 'positive' : 'negative'}`}>
                  R$ {formatCurrency(saldo)}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <CreditCardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={addCreditCardExpense}
        formatCurrency={formatCurrency}
        parseCurrency={parseCurrency}
        currentMonth={currentMonthName}
      />


      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, onConfirm: null, title: '', message: '' })}
        onConfirm={confirmModal.onConfirm || (() => {})}
        title={confirmModal.title}
        message={confirmModal.message}
      />
    </div>
  )
}

export default App
