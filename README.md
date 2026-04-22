# ✂ Scalar Barbearia — Sistema de Agendamento Premium

Sistema completo de agendamento online para barbearias, com painel do cliente, painel administrativo e banco de dados em tempo real via Firebase.

---


## ✨ Funcionalidades

### Cliente
- Cadastro e login seguro via Firebase Authentication
- Escolha de serviço com preço e duração
- Calendário interativo com datas disponíveis
- Seleção de horário em tempo real (horários já ocupados aparecem bloqueados)
- Resumo do pedido antes de confirmar
- Histórico de agendamentos com opção de cancelamento
- Notificação automática ao barbeiro via WhatsApp ao agendar ou cancelar

### Administrador (Barbeiro)
- Dashboard com estatísticas do dia, faturamento e total de clientes
- Gráfico de faturamento semanal
- Agenda completa com todos os agendamentos ordenados por data
- Ações rápidas: confirmar, concluir ou cancelar agendamentos
- Notificação automática ao cliente via WhatsApp ao confirmar ou concluir
- Gerenciamento de serviços: adicionar e remover
- Lista de clientes cadastrados com histórico
- Relatórios com gráficos de serviços mais escolhidos, status dos agendamentos e faturamento mensal
- Atualização em tempo real via Firestore listener

---

## 🗂️ Estrutura de Arquivos

```
/
├── index.html              # Estrutura principal (landing, cliente, admin)
├── firebase-config.js      # Credenciais do Firebase (configurar antes de usar)
├── css/
│   └── styler.css          # Estilos globais
└── js/
    ├── loja.js             # Banco de dados (Firestore) e estado global
    ├── utils.js            # Funções auxiliares ($, fmt, R, toast, sendWhatsApp)
    ├── modal.js            # Modal de login/cadastro
    ├── login.js            # Autenticação Firebase Auth
    ├── calendario.js       # Calendário, slots de horário e confirmação
    ├── client.js           # Dashboard do cliente e agendamentos
    └── adm.js              # Painel administrativo
```

---

## ⚙️ Configuração do Firebase

### 1. Criar o projeto
1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Clique em **"Adicionar projeto"** e dê um nome
3. Desative o Google Analytics e clique em **Criar projeto**

### 2. Ativar o Firestore
1. No menu lateral: **Firestore Database → Criar banco de dados**
2. Escolha **"Iniciar no modo de teste"**
3. Região recomendada: `southamerica-east1` (São Paulo)

### 3. Ativar Authentication
1. No menu: **Authentication → Começar**
2. Clique em **"E-mail/senha"** → Ativar → Salvar

### 4. Criar o usuário administrador
1. Em **Authentication → Usuários → Adicionar usuário**
2. Preencha o email e senha do barbeiro
3. **Copie o UID** gerado

### 5. Criar o documento do admin no Firestore
1. Vá em **Firestore → Iniciar coleção** → nome: `users`
2. ID do documento: **cole o UID copiado**
3. Adicione os campos:

| Campo  | Tipo   | Valor                        |
|--------|--------|------------------------------|
| id     | string | (o mesmo UID)                |
| name   | string | Admin                        |
| lname  | string | (vazio)                      |
| email  | string | email do barbeiro            |
| phone  | string | ex: `5581999999999`          |
| role   | string | `admin`                      |

> O campo `phone` deve estar no formato internacional sem o `+` (ex: `5581994912721`)

### 6. Configurar as credenciais no projeto
Abra o arquivo `firebase-config.js` e substitua pelos dados do seu projeto:

```js
const firebaseConfig = {
  apiKey:            "SEU_API_KEY",
  authDomain:        "SEU_PROJECT.firebaseapp.com",
  projectId:         "SEU_PROJECT_ID",
  storageBucket:     "SEU_PROJECT.firebasestorage.app",
  messagingSenderId: "SEU_SENDER_ID",
  appId:             "SEU_APP_ID"
};
```

> As credenciais estão em: **Configurações do projeto → Seus aplicativos → SDK**

---


## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML / CSS / JavaScript | Frontend puro, sem frameworks |
| Firebase Firestore | Banco de dados em tempo real |
| Firebase Authentication | Login e cadastro seguro |
| WhatsApp API (wa.me) | Notificações via link direto |
| Google Fonts | Tipografia (Cormorant Garamond + DM Sans) |

---

## 📱 Notificações WhatsApp

O sistema abre automaticamente o WhatsApp com mensagem pré-preenchida nos seguintes eventos:

- **Cliente agenda** → notifica o barbeiro
- **Cliente cancela** → notifica o barbeiro
- **Admin confirma agendamento** → notifica o cliente
- **Admin conclui atendimento** → notifica o cliente

> Isso usa o link `wa.me` — o WhatsApp é aberto no navegador para o usuário enviar manualmente. Não é envio automático (isso exigiria a API oficial paga do WhatsApp Business).

---

## 🔒 Regras de Segurança do Firestore

Após o período de teste (30 dias), atualize as regras em **Firestore → Regras**:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Usuários: cada um lê/escreve apenas seus próprios dados
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Serviços: qualquer autenticado lê; só admin escreve
    match /services/{docId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Agendamentos: autenticado lê/cria; admin pode atualizar qualquer um
    match /appointments/{docId} {
      allow read, create: if request.auth != null;
      allow update: if request.auth != null && (
        resource.data.uid == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
      );
    }
  }
}
```

---

## 📄 Licença

Este projeto foi desenvolvido para Aprendizado💡.
