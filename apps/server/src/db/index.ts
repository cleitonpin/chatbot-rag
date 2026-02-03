import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
import mongoose from "mongoose";
import { createEmbeddings } from "@/services/llm";

await mongoose.connect(process.env.DATABASE_URL || "").catch((error) => {
	console.log("Error connecting to database:", error);
});

const client = mongoose.connection.getClient().db("chatbot-docs");

const collection = client.collection("embeddings");

const embeddings = createEmbeddings();

const vectorStore = new MongoDBAtlasVectorSearch(embeddings, {
	collection: collection,
	indexName: "vector_index",
	textKey: "text",
	embeddingKey: "embedding",
});

const setupTTLIndex = async () => {
	try {
		const indexes = await collection.indexes();
		const ttlIndexExists = indexes.some(
			(index) =>
				index.name === "createdAt_1" ||
				(index.key && index.key.createdAt && index.expireAfterSeconds),
		);

		if (!ttlIndexExists) {
			await collection.createIndex(
				{ createdAt: 1 },
				{
					expireAfterSeconds: 86400,
					name: "createdAt_ttl_1day",
				},
			);
			console.log(
				"✅ TTL index criado com sucesso - documentos expiram em 1 dia",
			);
		} else {
			console.log("✅ TTL index já existe");
		}
	} catch (error) {
		console.error("❌ Erro ao criar TTL index:", error);
	}
};

setupTTLIndex();

export { client, vectorStore, embeddings };
