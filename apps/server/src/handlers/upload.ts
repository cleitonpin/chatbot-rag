import { AWS } from "../services/aws/aws";
import { ingestFile } from "../services/ingestion";

type UploadHandler = (params: {
	body: {
		files: File[] | File;
	};
	query: {
		sessionId: string;
	};
}) => Promise<Response>;

const allowedTypes = [
	"application/pdf",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"text/plain",
	"text/plain;charset=utf-8",
	"text/csv",
	"application/json",
];

const uploadHandler: UploadHandler = async ({
	body: { files: rawFiles },
	query: { sessionId },
}) => {
	// Normaliza para sempre trabalhar com array
	const files = Array.isArray(rawFiles) ? rawFiles : [rawFiles];
	console.log("Arquivo recebido:", files);

	const filesInvalid: Array<File> = [];

	const allFilesValid = files.every((file) => allowedTypes.includes(file.type));

	if (!allFilesValid) {
		return new Response(
			JSON.stringify({
				message:
					"Invalid file type. Only PDF, DOCX, TXT, CSV, and JSON are allowed.",
				invalidFiles: filesInvalid.map((f) => f.name),
			}),
			{ status: 400, headers: { "Content-Type": "application/json" } },
		);
	}

	for (const file of files) {
		const key = await AWS.uploadFile(file, sessionId);
		await ingestFile(key);
	}

	return new Response(
		JSON.stringify({
			message: "File uploaded successfully",
			files: files.map((file) => file.name),
		}),
		{ status: 200, headers: { "Content-Type": "application/json" } },
	);
};

export default uploadHandler;
