# ChatRAG - Setup Guide

Um sistema RAG (Retrieval-Augmented Generation) moderno para conversas inteligentes com documentos PDF.

## 🚀 Características

- **Interface Moderna**: Design limpo com Shadcn/UI e tema dark
- **Autenticação Segura**: Auth0 com login por email/senha e Google
- **RAG Avançado**: Vector search com MongoDB Atlas e Google Gemini AI  
- **Gestão de Sessões**: Limpeza automática para usuários não autenticados
- **Upload de Arquivos**: Processamento de PDFs com AWS S3
- **Streaming de Respostas**: Chat em tempo real
- **Responsivo**: Funciona perfeitamente em desktop e mobile

## 🛠️ Tech Stack

### Frontend
- **React 18** + **TypeScript** + **Vite**
- **Shadcn/UI** + **Tailwind CSS** (tema dark)
- **React Router v7** para roteamento
- **TanStack Query** para gerenciamento de estado
- **Auth0 React** para autenticação
- **Lucide React** para ícones modernos
- **Sonner** para notificações

### Backend
- **Bun** como runtime
- **Elysia** framework TypeScript-first
- **MongoDB Atlas** com vector search
- **LangChain** para RAG pipeline
- **Google Gemini AI** para embeddings e LLM
- **AWS S3** para armazenamento de arquivos
- **JWT** para autenticação

## 📋 Pré-requisitos

- **Node.js 18+** ou **Bun 1.0+**
- **MongoDB Atlas** account com vector search
- **Google AI Studio** API key
- **AWS S3** bucket configurado
- **Auth0** application configurada

## 🔧 Configuração

### 1. Clone e Instale Dependências

```bash
git clone <repository>
cd chatbot-rag
bun install
```

### 2. Configuração do Backend

```bash
cd apps/server
cp .env.example .env
```

Configure as variáveis no `.env`:

```env
# Database
DATABASE_URL=mongodb+srv://user:pass@cluster.mongodb.net/chatbot-rag

# Auth0
AUTH0_DOMAIN=your-domain.auth0.com
AUTH0_AUDIENCE=your-api-audience
JWT_SECRET=your-development-secret

# Google AI
GEMINI_API_KEY=your-gemini-api-key

# AWS S3
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your-bucket-name

# CORS
CORS_ORIGIN=http://localhost:5173
```

### 3. Configuração do Frontend

```bash
cd apps/frontend  
cp .env.example .env
```

Configure as variáveis no `.env`:

```env
# Auth0
VITE_AUTH0_DOMAIN=your-domain.auth0.com
VITE_AUTH0_CLIENT_ID=your-client-id
VITE_AUTH0_AUDIENCE=your-api-audience

# API
VITE_API_BASE_URL=http://localhost:3000
```

### 4. Configuração do MongoDB Atlas

1. **Crie um cluster** no MongoDB Atlas
2. **Configure Vector Search Index**:
   - Collection: `embeddings`
   - Index Name: `vector_index`
   - Fields:
     ```json
     {
       "fields": [
         {
           "type": "vector",
           "path": "embedding",
           "numDimensions": 768,
           "similarity": "cosine"
         },
         {
           "type": "filter", 
           "path": "sessionId"
         }
       ]
     }
     ```

### 5. Configuração do Auth0

1. **Crie uma aplicação SPA** no Auth0
2. **Configure URLs**:
   - Allowed Callback URLs: `http://localhost:5173/auth/callback`
   - Allowed Logout URLs: `http://localhost:5173`
   - Allowed Web Origins: `http://localhost:5173`
3. **Configure Social Connections** (opcional):
   - Google OAuth
   - GitHub OAuth
   - etc.

### 6. Configuração do AWS S3

1. **Crie um bucket S3**
2. **Configure políticas IAM** para upload/download
3. **Configure CORS** no bucket:
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "POST", "PUT", "DELETE"],
       "AllowedOrigins": ["http://localhost:5173"],
       "ExposeHeaders": []
     }
   ]
   ```

## 🚀 Executando o Projeto

### Desenvolvimento

```bash
# Root - ambos frontend e backend
bun dev

# Ou separadamente:
bun dev:server  # Backend na porta 3000
bun dev:web     # Frontend na porta 5173
```

### Build de Produção

```bash
bun build
```

### Verificar Types

```bash
bun check-types
```

### Linting

```bash
bun check
```

## 🎯 Funcionalidades

### 🔐 Autenticação
- **Login/Signup** com email e senha
- **Social Login** com Google e outros provedores
- **Sessões seguras** com JWT
- **Logout automático** em caso de token expirado

### 📄 Gestão de Documentos
- **Upload de PDFs** até 10MB
- **Processamento automático** com chunking e embeddings
- **Armazenamento seguro** no AWS S3
- **TTL automático** para limpeza de dados

### 💬 Chat Inteligente
- **RAG Pipeline** com vector similarity search
- **Streaming de respostas** em tempo real
- **Histórico de conversas** por sessão
- **Filtragem por sessão** para isolamento de dados

### 🎨 Interface
- **Design moderno** com Shadcn/UI
- **Tema dark** por padrão
- **Responsivo** para desktop e mobile
- **Notificações** com Sonner
- **Loading states** e feedback visual

## 🔧 Desenvolvimento

### Estrutura do Projeto

```
chatbot-rag/
├── apps/
│   ├── frontend/          # React + Vite app
│   │   ├── src/
│   │   │   ├── components/ui/    # Shadcn components
│   │   │   ├── pages/           # Páginas principais
│   │   │   ├── hooks/           # Custom hooks
│   │   │   ├── lib/             # Utilitários
│   │   │   └── routes/          # Configuração de rotas
│   │   └── ...
│   └── server/            # Elysia backend
│       ├── src/
│       │   ├── decorates/       # Middlewares
│       │   ├── routers/         # API routes
│       │   ├── services/        # Business logic
│       │   └── db/              # Database config
│       └── ...
├── CLAUDE.md              # Guia para Claude Code
└── SETUP.md              # Este arquivo
```

### Comandos Úteis

```bash
# Adicionar componente Shadcn
cd apps/frontend
bunx shadcn-ui@latest add button

# Debug backend
cd apps/server
bun --inspect src/index.ts

# Limpar node_modules
bun clean

# Verificar dependências
bun outdated
```

## 🐛 Troubleshooting

### Problemas Comuns

1. **Erro de CORS**: Verifique `CORS_ORIGIN` no backend
2. **Auth0 não funciona**: Confirme URLs no Auth0 dashboard
3. **MongoDB connection**: Verifique `DATABASE_URL` e whitelist de IPs
4. **Gemini API**: Confirme `GEMINI_API_KEY` válida
5. **AWS S3**: Verifique credenciais e políticas do bucket

### Logs

```bash
# Backend logs
cd apps/server && bun dev

# Frontend dev tools
# Abra Chrome DevTools na aba Network/Console
```

## 🚀 Deploy

### Frontend (Vercel/Netlify)
1. Configure variáveis de ambiente
2. Build command: `bun run build`
3. Output directory: `apps/frontend/dist`

### Backend (Railway/Render)
1. Configure variáveis de ambiente  
2. Build command: `cd apps/server && bun run build`
3. Start command: `cd apps/server && bun start`

## 📚 Recursos

- [Shadcn/UI Docs](https://ui.shadcn.com)
- [TanStack Query](https://tanstack.com/query)
- [Auth0 React SDK](https://auth0.com/docs/quickstart/spa/react)
- [Elysia Documentation](https://elysiajs.com)
- [LangChain Docs](https://js.langchain.com)

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-feature`
3. Commit: `git commit -m 'Add nova feature'`
4. Push: `git push origin feature/nova-feature`
5. Abra um Pull Request

## 📄 Licença

MIT License - veja [LICENSE](LICENSE) para detalhes.