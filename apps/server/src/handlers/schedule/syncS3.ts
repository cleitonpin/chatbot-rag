import { Patterns } from "@elysiajs/cron";
import { AWS } from "@/services/aws/aws";
import { ingestFile } from "@/services/ingestion";
import { createCron } from "./createCron";

export const syncS3ToVectorStore = async () => {
	console.log(
		"Iniciando sincronização de arquivos do S3 para o Vector Store...",
	);
	const filesS3 = await AWS.listFiles("temp/");

	if (!filesS3 || !filesS3.Contents) {
		console.warn("Nenhum arquivo encontrado no S3 para sincronizar.");
		return;
	}

	const pdfFiles = filesS3.Contents.filter((file) =>
		file.Key?.endsWith(".pdf"),
	);

	for (const file of pdfFiles) {
		if (file.Key) {
			await ingestFile(file.Key);
		}
	}
	console.log("Sincronização concluída.");
};

export const scheduleSyncS3 = createCron(
	"syncS3ToVectorStore",
	Patterns.EVERY_DAY_AT_MIDNIGHT,
	syncS3ToVectorStore,
);
