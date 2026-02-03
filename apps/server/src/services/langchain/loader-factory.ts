import { BaseLoader } from "./loaders/base-loader";

export class LoaderFactory {
	private static loaderMap: Record<string, () => BaseLoader> = {
		pdf: () => new (require("./loaders/pdf-loader").PDFDocumentLoader)(),
		txt: () => new (require("./loaders/txt-loader").TXTDocumentLoader)(),
		md: () => new (require("./loaders/txt-loader").TXTDocumentLoader)(),
		docx: () => new (require("./loaders/docx-loader").DOCXDocumentLoader)(),
		doc: () => new (require("./loaders/docx-loader").DOCXDocumentLoader)(),
		json: () => new (require("./loaders/json-loader").JSONDocumentLoader)(),
		csv: () => new (require("./loaders/csv-loader").CSVDocumentLoader)(),
	};

	static getLoader(fileName: string): BaseLoader {
		const extension = fileName.toLowerCase().split(".").pop() || "";

		const loaderFactory = this.loaderMap[extension];

		if (!loaderFactory) {
			throw new Error(`Tipo de arquivo não suportado: .${extension}`);
		}

		return loaderFactory();
	}
}
