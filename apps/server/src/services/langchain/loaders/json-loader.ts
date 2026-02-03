import { JSONLoader } from "langchain/document_loaders/fs/json";
import { BaseLoader } from "./base-loader";

export class JSONDocumentLoader extends BaseLoader {
	async load(fileBytes: Buffer, fileName: string) {
		const jsonLoader = new JSONLoader(new Blob([fileBytes]));
		const documents = await jsonLoader.load();
		return documents;
	}

	supports(fileType: string): boolean {
		return fileType === "json";
	}
}
