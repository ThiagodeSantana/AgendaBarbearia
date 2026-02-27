# Estrutura do Projeto - AgendaBarbearia

## 📁 Organização de Arquivos

### `/tela`
Contém o arquivo HTML principal da aplicação
- **index.html** - Página única com toda a interface (Landing, Dashboard Cliente, Dashboard Admin)

### `/style`
Estilos CSS da aplicação
- **styler.css** - Arquivo CSS unificado com:
  - Variáveis CSS (cores, espaçamentos)
  - Reset e estilos globais
  - Componentes (botões, cards, modais)
  - Layouts responsivos (grid, flexbox)
  - Temas visual (dark mode com ouro/dourado)

### `/appjs`
Lógica JavaScript organizada por funcionalidade

| Arquivo | Responsabilidade |
|---------|---------|
| **loja.js** | Base de dados em memória (DB) com usuários, serviços e agendamentos |
| **utils.js** | Funções utilitárias globais (`$`, `fmt`, `R`, `toast`, etc) |
| **modal.js** | Controle de modais (abrir/fechar abas de login/registro) |
| **login.js** | Autenticação (`doLogin`, `doRegister`, `logout`) |
| **calendario.js** | Sistema de calendário e agendamento (`renderCal`, `pickDate`, `pickTime`, `confirmBooking`) |
| **client.js** | Dashboard do cliente (`goClient`, `renderSvcGrid`, `renderClientApts`) |
| **adm.js** | Dashboard administrativo (`goAdmin`, `adminNav`, `refreshAdmin`) |

### `/datastore`
Banco de dados
- **loja.js** - Objeto `DB` global com estrutura de dados em memória

## 🔄 Fluxo de Carregamento

1. HTML carrega na ordem:
   ```html
   <script src="../datastore/loja.js"></script>      <!-- DB disponível -->
   <script src="../appjs/utils.js"></script>         <!-- Funções utilitárias -->
   <script src="../appjs/modal.js"></script>         <!-- Modais -->
   <script src="../appjs/login.js"></script>         <!-- Autenticação -->
   <script src="../appjs/calendario.js"></script>    <!-- Calendário -->
   <script src="../appjs/client.js"></script>        <!-- Cliente -->
   <script src="../appjs/adm.js"></script>           <!-- Admin -->
   ```

## 🎨 Variáveis CSS Principais

```css
--gold:       #B8943A      /* Cor primária -->
--gold-lt:    #D4AF5A      /* Ouro claro -->
--gold-dk:    #8A6B22      /* Ouro escuro -->
--black:      #080808      /* Preto de fundo -->
--surface:    #141414      /* Superfície -->
--cream:      #EDE8DC      /* Texto claro -->
```

## 📊 Estrutura de Dados (DB)

### Users
```javascript
{ 
  id: 1,
  name: "João",
  lname: "Silva",
  email: "joao@email.com",
  phone: "(11) 99000-0001",
  pass: "123456",
  role: "client" // ou "admin"
}
```

### Services
```javascript
{
  id: 1,
  ico: "✂",
  name: "Corte Social",
  desc: "Corte clássico...",
  price: 45,
  dur: 45 // duração em minutos
}
```

### Appointments
```javascript
{
  id: 1,
  uid: 1,        // user id
  sid: 2,        // service id
  date: "2026-02-28",
  time: "09:00",
  status: "confirmed" // pending, completed, cancelled
}
```

## 🔐 Estados Globais

```javascript
let current = null;      // Usuário logado
let pick = { ... };      // Dados do agendamento em construção
let cal = { y, m };      // Ano e mês do calendário
```

## 🎯 Funções Principais

### Navegação
- `showScreen(id)` - Exibe a tela desejada
- `goClient()` - Inicializa dashboard do cliente
- `goAdmin()` - Inicializa dashboard do admin

### Autenticação
- `doLogin()` - Realiza login
- `doRegister()` - Realiza registro
- `logout()` - Desconecta usuário

### Agendamento
- `renderSvcGrid()` - Renderiza grade de serviços
- `pickSvc(id)` - Seleciona serviço
- `renderCal()` - Renderiza calendário
- `pickDate(ds)` - Seleciona data
- `renderSlots()` - Renderiza horários disponíveis
- `pickTime(t)` - Seleciona horário
- `confirmBooking()` - Confirma agendamento

### Utilidades
- `$(id)` - Shortcut para `getElementById`
- `fmt(ds)` - Formata data
- `R(v)` - Formata moeda (R$)
- `toast(msg, err)` - Notificação

## 💡 Próximos Passos para Melhorias

1. Migrar para banco de dados real (Firebase, MongoDB)
2. Implementar autenticação backend
3. Validação de formulários com feedback
4. Persistência de dados (localStorage ou API)
5. Responsividade mobile aprimorada
6. Testes unitários e integração
7. Otimização de performance (code splitting)

## 🚀 Executando o Projeto

1. Abra `tela/index.html` no navegador
2. Não requer servidor - funciona totalmente no cliente
3. Dados são perdidos ao recarregar (armazenamento em memória)
