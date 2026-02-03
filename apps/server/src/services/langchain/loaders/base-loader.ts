export abstract class BaseLoader {
	abstract load(
		fileBytes: Buffer | Uint8Array<ArrayBufferLike>,
		fileName: string,
	): Promise<any[]>;
	abstract supports(fileExtension: string): boolean;

	protected getFileExtension(fileName: string): string {
		return fileName.toLowerCase().split(".").pop() || "";
	}
}
