# chatbot-rag

This project was created with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack), a modern TypeScript stack that combines Elysia, and more.

## Features

- **TypeScript** - For type safety and improved developer experience
- **Elysia** - Type-safe, high-performance framework
- **Bun** - Runtime environment
- **Mongoose** - TypeScript-first ORM
- **MongoDB** - Database engine
- **Biome** - Linting and formatting
- **Husky** - Git hooks for code quality

## Getting Started

First, install the dependencies:

```bash
bun install
```
## Database Setup

This project uses MongoDB with Mongoose.

1. Make sure you have MongoDB set up.
2. Update your `apps/server/.env` file with your MongoDB connection URI.

3. Apply the schema to your database:
```bash
bun db:push
```


Then, run the development server:

```bash
bun dev
```

The API is running at [http://localhost:3000](http://localhost:3000).



## Project Structure

```
chatbot-rag/
├── apps/
│   └── server/      # Backend API (Elysia)
```

## Available Scripts

- `bun dev`: Start all applications in development mode
- `bun build`: Build all applications
- `bun dev:web`: Start only the web application
- `bun dev:server`: Start only the server
- `bun check-types`: Check TypeScript types across all apps
- `bun db:push`: Push schema changes to database
- `bun db:studio`: Open database studio UI
- `bun check`: Run Biome formatting and linting

Componente Tecnologia Sugerida Responsabilidade
Upload de Arquivos Cliente (Frontend) -> S3 Enviar o arquivo PDF para um bucket S3.
Pipeline de Ingestão AWS Lambda + LangChain (Disparado por evento) Processar o PDF, criar embeddings e salvar o documento inteiro (texto + embedding) no MongoDB Atlas.
Armazenamento MongoDB Atlas Armazenar permanentemente TUDO: os metadados do arquivo, os chunks de texto e os vetores correspondentes, tudo no mesmo lugar.
Servidor de API Elysia + LangChain (Em tempo real) Receber perguntas, usar $vectorSearch para consultar o MongoDB Atlas e orquestrar a resposta do LLM.
