import { CSVLoader } from "@langchain/community/document_loaders/fs/csv";
import { BaseLoader } from "./base-loader";

export class CSVDocumentLoader extends BaseLoader {
	async load(fileBytes: Buffer, fileName: string) {
		const loader = new CSVLoader(new Blob([fileBytes]));
		return await loader.load();
	}

	supports(fileExtension: string): boolean {
		return fileExtension === "csv";
	}
}
