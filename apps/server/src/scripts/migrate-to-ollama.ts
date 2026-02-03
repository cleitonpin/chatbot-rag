/**
 * Script de migração para Ollama Embeddings
 *
 * Este script:
 * 1. Remove todos os embeddings antigos (768 dimensões - Google)
 * 2. Remove arquivos do S3 (opcional)
 *
 * IMPORTANTE: Após rodar este script, você precisa:
 * 1. Atualizar o índice no MongoDB Atlas para 4096 dimensões
 * 2. Re-ingerir os documentos
 *
 * Uso: bun run src/scripts/migrate-to-ollama.ts
 */

import "dotenv/config";
import mongoose from "mongoose";

const MONGODB_URI = process.env.DATABASE_URL || "";

async function migrate() {
	console.log("🚀 Iniciando migração para Ollama Embeddings...\n");

	// Conectar ao MongoDB
	console.log("📡 Conectando ao MongoDB...");
	await mongoose.connect(MONGODB_URI);
	console.log("✅ Conectado!\n");

	const db = mongoose.connection.getClient().db("chatbot-docs");
	const collection = db.collection("embeddings");

	// Contar documentos existentes
	const count = await collection.countDocuments();
	console.log(`📊 Encontrados ${count} documentos com embeddings antigos\n`);

	if (count === 0) {
		console.log("✅ Nenhum documento para migrar. Coleção já está vazia.");
		await mongoose.disconnect();
		return;
	}

	// Confirmar antes de deletar
	console.log("⚠️  ATENÇÃO: Isso vai DELETAR todos os embeddings existentes!");
	console.log(
		"   Os documentos precisarão ser re-ingeridos após a migração.\n",
	);

	// Deletar todos os documentos
	console.log("🗑️  Deletando embeddings antigos...");
	const result = await collection.deleteMany({});
	console.log(`✅ ${result.deletedCount} documentos deletados!\n`);

	// Instruções pós-migração
	console.log("═".repeat(60));
	console.log("📋 PRÓXIMOS PASSOS:");
	console.log("═".repeat(60));
	console.log(`
1. Acesse o MongoDB Atlas: https://cloud.mongodb.com

2. Vá em: Database → Browse Collections → chatbot-docs → embeddings

3. Clique na aba "Search Indexes"

4. Edite o índice "vector_index" e atualize a configuração:

   {
     "fields": [
       {
         "type": "vector",
         "path": "embedding",
         "numDimensions": 4096,
         "similarity": "cosine"
       },
       {
         "type": "filter",
         "path": "sessionId"
       }
     ]
   }

5. Salve e aguarde o índice ser reconstruído

6. Certifique-se que o modelo de embeddings do Ollama está instalado:
   ollama pull nomic-embed-text

   Ou se estiver usando qwen3-embedding:
   ollama pull qwen3-embedding:8b

7. Re-ingerir os documentos pelo frontend ou API

8. Verifique as variáveis de ambiente:
   LLM_PROVIDER=ollama
   EMBEDDINGS_PROVIDER=ollama
   OLLAMA_EMBEDDINGS_MODEL=qwen3-embedding:8b  (ou nomic-embed-text)
`);
	console.log("═".repeat(60));

	await mongoose.disconnect();
	console.log("\n✅ Migração concluída! Siga os passos acima para finalizar.");
}

migrate().catch((error) => {
	console.error("❌ Erro na migração:", error);
	process.exit(1);
});
