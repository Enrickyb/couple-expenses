// Configuração do Firebase
// IMPORTANTE: As credenciais devem estar no arquivo .env

import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

// Configuração do Firebase - Carrega do arquivo .env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ""
}

// Verifica se Firebase está configurado
export const isFirebaseConfigured = () => {
  return firebaseConfig.apiKey !== "" &&
    firebaseConfig.apiKey !== undefined &&
    firebaseConfig.projectId !== "" &&
    firebaseConfig.projectId !== undefined
}

// Inicializa Firebase apenas se configurado
let app = null
let db = null
let auth = null

if (isFirebaseConfigured()) {
  try {
    app = initializeApp(firebaseConfig)
    db = getFirestore(app)
    auth = getAuth(app)
  } catch (error) {
    console.error('Erro ao inicializar Firebase:', error)
  }
}

export { db, auth }
export default app
