import { TextLoader } from "langchain/document_loaders/fs/text";
import { BaseLoader } from "./base-loader";

export class TXTDocumentLoader extends BaseLoader {
	async load(fileBytes: Buffer, fileName: string) {
		const loader = new TextLoader(new Blob([fileBytes]));
		return await loader.load();
	}

	supports(fileExtension: string): boolean {
		return fileExtension === "txt";
	}
}
