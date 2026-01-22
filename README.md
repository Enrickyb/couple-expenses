# 💰 Controle de Gastos

Sistema completo de controle de gastos pessoais desenvolvido em React com suporte a gastos parcelados no cartão de crédito.

## ✨ Funcionalidades

### 📊 Categorias de Controle
- **💰 Entradas** - Registre suas receitas e ganhos
- **💳 Cartão de Crédito** - Gastos parcelados que se distribuem automaticamente nos meses seguintes
- **🏠 Gastos (fixos)** - Despesas recorrentes fixas (aluguel, internet, etc.)
- **🛒 Gastos (não fixos)** - Despesas variáveis únicas
- **🔄 Gastos (não fixos e recorrentes)** - Despesas variáveis que se repetem

### 🎯 Recursos Principais
- ✅ **Organização por mês** com navegação intuitiva entre meses
- ✅ **Gastos parcelados no cartão** - Adicione gastos e eles aparecem automaticamente nos meses seguintes
- ✅ **Parcela inicial personalizada** - Comece a adicionar parcelas a partir de qualquer número (ex: já pagou 2, comece na 3ª)
- ✅ **Distribuição automática** - Parcelas são criadas automaticamente em cada mês
- ✅ **Sincronização entre dispositivos** - Use Firebase para acessar seus dados de qualquer lugar
- ✅ **Adicionar e remover** itens em cada categoria
- ✅ **Cálculo automático** de totais por categoria
- ✅ **Resumo mensal completo** com saldo detalhado
- ✅ **Armazenamento local** (localStorage) - Fallback quando Firebase não está configurado
- ✅ **Formatação brasileira** de valores monetários (R$ com vírgula)
- ✅ **Interface moderna** com gradientes e animações suaves
- ✅ **Design responsivo** para mobile e desktop

## 🚀 Instalação

```bash
npm install
```

## ▶️ Executar

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`

## 📦 Build para produção

```bash
npm run build
```

## 📁 Estrutura do Projeto

```
expense-project/
├── src/
│   ├── components/
│   │   ├── ExpenseSection.jsx          # Componente reutilizável para seções
│   │   ├── CreditCardSection.jsx       # Seção de gastos no cartão
│   │   ├── CreditCardModal.jsx         # Modal para adicionar gastos parcelados
│   │   └── CreditCardModal.css         # Estilos do modal
│   ├── App.jsx                         # Componente principal
│   ├── App.css                         # Estilos do App
│   ├── main.jsx                        # Ponto de entrada
│   └── index.css                       # Estilos globais
├── index.html
├── package.json
└── vite.config.js
```

## 📖 Como Usar

### Navegação entre Meses
- Use os botões **"← Mês Anterior"** e **"Próximo Mês →"** para navegar entre os meses
- Os dados são organizados automaticamente por mês

### Adicionar Gastos Normais
1. Clique em **"+ Adicionar [categoria]"** na seção desejada
2. Preencha a descrição e o valor
3. Os totais são calculados automaticamente

### Adicionar Gastos no Cartão de Crédito (Parcelados)
1. Clique no botão **"💳 Adicionar Gasto no Cartão de Crédito"**
2. Preencha:
   - **Descrição** do gasto (ex: "Notebook", "Viagem")
   - **Valor Total** do gasto
   - **Número de Parcelas** (1 a 24)
   - **Começar na Parcela** - Selecione em qual parcela você já está pagando
3. Clique em **"Adicionar"**
4. O sistema automaticamente:
   - Divide o valor total pelo número de parcelas
   - Cria apenas as parcelas restantes a partir da parcela selecionada
   - As parcelas aparecem automaticamente quando você navegar para os meses seguintes

### Exemplo de Uso de Parcelas
**Cenário 1: Começando do zero**
- Você está em **Janeiro/2024**
- Adiciona um gasto de **R$ 1.200,00** em **3 parcelas**, começando na **1ª parcela**
- Resultado:
  - **Janeiro/2024**: Parcela 1/3 de R$ 400,00
  - **Fevereiro/2024**: Parcela 2/3 de R$ 400,00 (aparece automaticamente)
  - **Março/2024**: Parcela 3/3 de R$ 400,00 (aparece automaticamente)

**Cenário 2: Já pagou algumas parcelas**
- Você está em **Março/2024**
- Adiciona um gasto de **R$ 1.200,00** em **5 parcelas**, começando na **3ª parcela** (já pagou as 2 primeiras)
- Resultado:
  - **Março/2024**: Parcela 3/5 de R$ 240,00
  - **Abril/2024**: Parcela 4/5 de R$ 240,00 (aparece automaticamente)
  - **Maio/2024**: Parcela 5/5 de R$ 240,00 (aparece automaticamente)

### Remover Itens
- Use o botão **"Remover"** ao lado de cada item para excluí-lo
- Para gastos parcelados, você pode remover parcelas individuais

### Resumo Mensal
- O resumo mostra:
  - Total de entradas
  - Total de gastos (incluindo cartão de crédito)
  - Saldo do mês (entradas - gastos)
  - Cores indicam se o saldo é positivo (verde) ou negativo (vermelho)

## 🎨 Melhorias Visuais

- **Gradientes modernos** em botões e cabeçalhos
- **Animações suaves** em interações
- **Cores diferenciadas** por categoria
- **Badges** para indicar parcelas (ex: "2/5")
- **Design responsivo** que funciona em qualquer dispositivo
- **Feedback visual** em todas as ações

## 💾 Armazenamento e Sincronização

### Modo Local (Padrão)
Por padrão, os dados são salvos no **localStorage** do navegador:
- ✅ Seus dados persistem entre sessões
- ✅ Não é necessário criar conta ou fazer login
- ⚠️ Os dados são específicos do navegador e dispositivo
- ⚠️ Limpar o cache do navegador pode apagar os dados

### Sincronização com Firebase (Opcional)
Para sincronizar entre dispositivos, configure o Firebase:
- ✅ Acesse seus dados de qualquer dispositivo
- ✅ Sincronização em tempo real
- ✅ Backup automático na nuvem
- ✅ Plano gratuito generoso do Firebase

**Veja o guia completo:** [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

**Resumo rápido:**
1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Configure o Firestore Database
3. Copie suas credenciais para `src/config/firebase.js`
4. Pronto! Seus dados serão sincronizados automaticamente

## 🔧 Tecnologias Utilizadas

- **React 18** - Biblioteca JavaScript para interfaces
- **Vite** - Build tool moderna e rápida
- **CSS3** - Estilização com gradientes e animações
- **LocalStorage** - Armazenamento local dos dados
