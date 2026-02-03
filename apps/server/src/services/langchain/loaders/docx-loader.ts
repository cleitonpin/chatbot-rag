import { DocxLoader } from "@langchain/community/document_loaders/fs/docx";

import { BaseLoader } from "./base-loader";

export class DOCXDocumentLoader extends BaseLoader {
	async load(fileBytes: Buffer, fileName: string) {
		const loader = new DocxLoader(new Blob([fileBytes]), {
			type: fileName.endsWith(".docx") ? "docx" : "doc",
		});
		return await loader.load();
	}

	supports(fileExtension: string): boolean {
		return fileExtension === "docx";
	}
}
