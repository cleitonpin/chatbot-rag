const API_BASE_URL = "http://localhost:3000";

export interface ChatMessage {
	id: string;
	content: string;
	sender: "user" | "bot";
	timestamp: Date;
}

export interface UploadResponse {
	files: string[];
}

export interface SessionInfo {
	sessionId: string;
	deletedDocuments: number;
	message: string;
}

class APIClient {
	private baseURL: string;

	constructor(baseURL: string = API_BASE_URL) {
		this.baseURL = baseURL;
	}

	async uploadFile(files: File[], sessionId: string): Promise<UploadResponse> {
		const formData = new FormData();
		files.forEach((file) => {
			formData.append("files", file);
		});

		const response = await fetch(
			`${this.baseURL}/upload?sessionId=${sessionId}`,
			{
				method: "POST",
				body: formData,
			},
		);

		if (!response.ok) {
			throw new Error(`Upload failed: ${response.statusText}`);
		}

		return response.json();
	}

	async sendMessage(
		question: string,
		sessionId: string,
		history: ChatMessage[] = [],
	): Promise<Response> {
		const response = await fetch(
			`${this.baseURL}/chat?question=${encodeURIComponent(question)}`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					history,
					sessionId,
				}),
			},
		);

		if (!response.ok) {
			throw new Error(`Chat request failed: ${response.statusText}`);
		}

		return response;
	}

	async deleteSession(sessionId: string): Promise<SessionInfo> {
		const response = await fetch(`${this.baseURL}/session/${sessionId}`, {
			method: "DELETE",
		});

		if (!response.ok) {
			throw new Error(`Session deletion failed: ${response.statusText}`);
		}

		return response.json();
	}
}

export const apiClient = new APIClient();
