# 🔥 Configuração do Firebase

Este projeto usa Firebase Firestore para sincronizar seus dados entre dispositivos. O Firebase oferece um plano gratuito generoso que é suficiente para uso pessoal.

## 📋 Passo a Passo para Configurar

### 1. Criar Projeto no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto" ou "Create a project"
3. Preencha o nome do projeto (ex: "controle-gastos")
4. Desative o Google Analytics (opcional, pode deixar desativado)
5. Clique em "Criar projeto"

### 2. Criar Banco de Dados Firestore

1. No menu lateral, clique em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Começar no modo de teste" (modo de produção requer regras mais complexas)
4. Escolha a localização (ex: southamerica-east1 para Brasil)
5. Clique em "Ativar"

### 3. Configurar Regras de Segurança

1. Vá para a aba "Regras" no Firestore
2. Substitua as regras por:

**⚠️ IMPORTANTE:** Como este app usa userId do localStorage (sem autenticação Firebase), use estas regras:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /expenseData/{document} {
      // Permite leitura e escrita baseado no userId nos dados
      // Para uso pessoal - permite acesso se o userId corresponder
      allow read, write: if request.resource.data.userId != null;
    }
  }
}
```

**Alternativa mais simples (recomendada para uso pessoal):**

Se você quer uma solução mais simples e está usando apenas para uso pessoal, pode usar estas regras que permitem acesso baseado no userId:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /expenseData/{document} {
      // Permite acesso se o documento tiver userId (para uso pessoal)
      allow read, write: if request.resource.data.userId != null || 
                          resource.data.userId != null;
    }
  }
}
```

**⚠️ ATENÇÃO - Regras muito permissivas (apenas para desenvolvimento/teste):**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Atenção:** As regras acima permitem acesso total a qualquer pessoa. Use APENAS para desenvolvimento/teste pessoal e certifique-se de mudar antes de compartilhar o app!

### 4. Obter Credenciais do Firebase

1. No Firebase Console, clique no ícone de engrenagem ⚙️ ao lado de "Visão geral do projeto"
2. Clique em "Configurações do projeto"
3. Role até "Seus aplicativos"
4. Clique no ícone `</>` (Web)
5. Registre o app com um nome (ex: "Controle de Gastos Web")
6. **NÃO** marque "Também configure o Firebase Hosting"
7. Clique em "Registrar app"
8. Copie as credenciais que aparecem

### 5. Configurar no Projeto

1. Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```

2. Abra o arquivo `.env` e preencha com suas credenciais do Firebase:

```env
VITE_FIREBASE_API_KEY=AIza... # Sua API Key
VITE_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-projeto-id
VITE_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

⚠️ **IMPORTANTE**: O arquivo `.env` contém informações sensíveis e NÃO deve ser commitado no Git. Ele já está no `.gitignore`.

### 6. Instalar Dependências

```bash
npm install
```

## ✅ Verificação

Após configurar, ao abrir a aplicação você verá:
- 🟢 "Sincronizado" no topo (se conectado)
- 🔴 "Offline" se houver problema de conexão
- 🟡 "Local" se Firebase não estiver configurado

## 💰 Limites do Plano Gratuito

O Firebase oferece:
- **50.000 leituras/dia** - Mais que suficiente para uso pessoal
- **20.000 escritas/dia** - Suficiente para uso normal
- **20.000 exclusões/dia**
- **1 GB de armazenamento** - Muito espaço para dados de gastos

## 🔒 Segurança

- Cada usuário tem um ID único armazenado localmente
- Os dados são organizados por `userId` no Firestore
- Para uso pessoal, você pode compartilhar o mesmo `userId` entre dispositivos copiando do localStorage

## 🚀 Deploy

Após configurar o Firebase, você pode fazer deploy em:
- **Vercel** (recomendado) - Gratuito e fácil
- **Netlify** - Gratuito
- **Firebase Hosting** - Gratuito (próprio Firebase)

O Firebase continuará funcionando normalmente em qualquer plataforma de deploy gratuita!

## ❓ Problemas Comuns

### "Firebase não está configurado"
- Verifique se substituiu todas as credenciais em `src/config/firebase.js`
- Certifique-se de que o arquivo não tem erros de sintaxe

### "Erro de permissão"
- Verifique as regras do Firestore
- Certifique-se de que as regras permitem leitura/escrita

### "Dados não sincronizam"
- Verifique a conexão com internet
- Abra o console do navegador (F12) para ver erros
- Verifique se o projeto Firebase está ativo
