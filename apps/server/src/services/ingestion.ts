import "dotenv/config";
import type { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { vectorStore } from "@/db";
import { ChunkModel } from "@/db/models/chunk";
import { AWS } from "@/services/aws/aws";
import { LoaderFactory } from "./langchain/loader-factory";

const textSplitter = new RecursiveCharacterTextSplitter({
	chunkSize: 1500,
	chunkOverlap: 200,
});

export const ingestFile = async (fileKey: string) => {
	console.log(`Iniciando ingestão para o arquivo: ${fileKey}`);

	try {
		const deleteResult = await ChunkModel.deleteMany({ sourceKey: fileKey });
		if (deleteResult.deletedCount > 0) {
			console.log(
				`Documentos antigos para ${fileKey} removidos: ${deleteResult.deletedCount}`,
			);
		}
	} catch (error) {
		console.error(`Erro ao remover documentos antigos para ${fileKey}:`, error);
		return;
	}

	let documents: Document[];
	try {
		const fileBytes = await AWS.getFileContent(fileKey);
		const fileName = fileKey.split("/").pop() || "unknown";

		const loader = LoaderFactory.getLoader(fileName);
		documents = await loader.load(fileBytes, fileName);
	} catch (error) {
		console.error(
			`Falha ao baixar ou carregar o arquivo ${fileKey} do S3.`,
			error,
		);
		return;
	}

	const chunks = await textSplitter.splitDocuments(documents);

	const sessionId = fileKey.split("/")[1];

	const chunksWithSource = chunks.map((chunk, index) => {
		const fileName = fileKey.split("/").pop() || "unknown";

		chunk.metadata = {
			...chunk.metadata,
			sourceKey: fileKey,
			sessionId: sessionId,
			source: fileName, // Nome do arquivo original
			page: chunk.metadata?.loc?.pageNumber || null, // Página (se disponível)
			chunk_index: index,
			createdAt: new Date(),
		};
		return chunk;
	});

	console.log(chunksWithSource[0]);

	try {
		await vectorStore.addDocuments(chunksWithSource);
		console.log(
			`Ingestão concluída com sucesso para ${fileKey}. ${chunksWithSource.length} chunks adicionados.`,
		);
	} catch (error) {
		console.error(
			`Erro ao adicionar documentos ao vector store para ${fileKey}:`,
			error,
		);
	}
};
