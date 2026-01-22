import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../config/firebase'

const COLLECTION_NAME = 'expenseData'

// Função para obter o ID do usuário (pode ser anônimo ou autenticado)
const getUserId = () => {
  // Por enquanto, usa um ID fixo. Depois pode integrar com autenticação
  const userId = localStorage.getItem('userId')
  if (!userId) {
    const newUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem('userId', newUserId)
    return newUserId
  }
  return userId
}

// Salva ou atualiza os dados de um mês específico
export const saveMonthData = async (monthKey, monthData) => {
  if (!isFirebaseConfigured() || !db) {
    return false
  }
  try {
    const userId = getUserId()
    const docRef = doc(db, COLLECTION_NAME, `${userId}_${monthKey}`)
    await setDoc(docRef, {
      userId,
      monthKey,
      data: monthData,
      updatedAt: new Date().toISOString()
    }, { merge: true })
    return true
  } catch (error) {
    console.error('Erro ao salvar dados:', error)
    return false
  }
}

// Carrega os dados de um mês específico
export const loadMonthData = async (monthKey) => {
  if (!isFirebaseConfigured() || !db) {
    return null
  }
  try {
    const userId = getUserId()
    const docRef = doc(db, COLLECTION_NAME, `${userId}_${monthKey}`)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      return docSnap.data().data
    }
    return null
  } catch (error) {
    console.error('Erro ao carregar dados:', error)
    return null
  }
}

// Carrega todos os dados do usuário
export const loadAllData = async () => {
  if (!isFirebaseConfigured() || !db) {
    return {}
  }
  try {
    const userId = getUserId()
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    )
    
    const querySnapshot = await getDocs(q)
    const allData = {}
    
    querySnapshot.forEach((doc) => {
      const { monthKey, data } = doc.data()
      allData[monthKey] = data
    })
    
    return allData
  } catch (error) {
    console.error('Erro ao carregar todos os dados:', error)
    return {}
  }
}

// Escuta mudanças em tempo real para um mês específico
export const subscribeToMonthData = (monthKey, callback) => {
  if (!isFirebaseConfigured() || !db) {
    return () => {}
  }
  const userId = getUserId()
  const docRef = doc(db, COLLECTION_NAME, `${userId}_${monthKey}`)
  
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data().data)
    } else {
      callback(null)
    }
  }, (error) => {
    console.error('Erro ao escutar mudanças:', error)
    callback(null)
  })
}

// Escuta mudanças em tempo real para todos os dados do usuário
export const subscribeToAllData = (callback) => {
  if (!isFirebaseConfigured() || !db) {
    return () => {}
  }
  const userId = getUserId()
  const q = query(
    collection(db, COLLECTION_NAME),
    where('userId', '==', userId)
  )
  
  return onSnapshot(q, (querySnapshot) => {
    const allData = {}
    querySnapshot.forEach((doc) => {
      const { monthKey, data } = doc.data()
      allData[monthKey] = data
    })
    callback(allData)
  }, (error) => {
    console.error('Erro ao escutar mudanças:', error)
    callback({})
  })
}

// Remove os dados de um mês específico
export const deleteMonthData = async (monthKey) => {
  if (!isFirebaseConfigured() || !db) {
    return false
  }
  try {
    const userId = getUserId()
    const docRef = doc(db, COLLECTION_NAME, `${userId}_${monthKey}`)
    await deleteDoc(docRef)
    return true
  } catch (error) {
    console.error('Erro ao deletar dados:', error)
    return false
  }
}
