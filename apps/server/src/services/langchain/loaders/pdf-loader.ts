import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { BaseLoader } from "./base-loader";

export class PDFDocumentLoader extends BaseLoader {
	async load(fileBytes: Buffer, fileName: string) {
		const loader = new PDFLoader(new Blob([fileBytes]), {
			splitPages: false,
		});
		return await loader.load();
	}

	supports(fileExtension: string): boolean {
		return fileExtension === "pdf";
	}
}
