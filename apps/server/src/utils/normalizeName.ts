export const sanitizeFileName = (fileName: string): string => {
	return fileName
		.normalize("NFD") // separa acento de letra
		.replace(/\p{Mn}/gu, "") // remove acentos
		.replace(/\s+/g, "_") // espaços por "_"
		.replace(/[^a-zA-Z0-9._-]/g, ""); // remove caracteres inválidos
};
