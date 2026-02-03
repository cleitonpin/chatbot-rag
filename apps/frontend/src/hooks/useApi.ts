import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuthNew";
import {
	apiClient,
	type ChatMessage,
	type UploadResponse,
	type SessionInfo,
} from "@/lib/api";

// Enhanced API client with auth
class AuthApiClient {
	private getAuthHeaders = async (
		getAccessToken?: () => Promise<string | null>,
	) => {
		const headers: Record<string, string> = {
			"Content-Type": "application/json",
		};

		if (getAccessToken) {
			try {
				const token = await getAccessToken();
				if (token) {
					headers.Authorization = `Bearer ${token}`;
				}
			} catch (error) {
				console.warn("Failed to get access token:", error);
			}
		}

		return headers;
	};

	async uploadFile(
		file: File,
		sessionId: string,
		getAccessToken?: () => Promise<string | null>,
	): Promise<UploadResponse> {
		const formData = new FormData();
		formData.append("file", file);

		const headers: Record<string, string> = {};
		if (getAccessToken) {
			try {
				const token = await getAccessToken();
				if (token) {
					headers.Authorization = `Bearer ${token}`;
				}
			} catch (error) {
				console.warn("Failed to get access token:", error);
			}
		}

		const response = await fetch(
			`http://localhost:3000/upload?sessionId=${sessionId}`,
			{
				method: "POST",
				headers,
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
		getAccessToken?: () => Promise<string | null>,
	): Promise<Response> {
		const headers = await this.getAuthHeaders(getAccessToken);
		delete headers["Content-Type"]; // Let browser set it for streaming

		const response = await fetch(
			`http://localhost:3000/chat?question=${encodeURIComponent(question)}`,
			{
				method: "POST",
				headers,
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

	async deleteSession(
		sessionId: string,
		getAccessToken?: () => Promise<string | null>,
	): Promise<SessionInfo> {
		const headers = await this.getAuthHeaders(getAccessToken);

		const response = await fetch(`http://localhost:3000/session/${sessionId}`, {
			method: "DELETE",
			headers,
		});

		if (!response.ok) {
			throw new Error(`Session deletion failed: ${response.statusText}`);
		}

		return response.json();
	}

	async getHealth(getAccessToken?: () => Promise<string | null>) {
		const headers = await this.getAuthHeaders(getAccessToken);

		const response = await fetch("http://localhost:3000/", {
			headers,
		});

		if (!response.ok) {
			throw new Error(`Health check failed: ${response.statusText}`);
		}

		return response.json();
	}
}

const authApiClient = new AuthApiClient();

// Custom hooks
export function useUploadFile() {
	const { getAccessToken, isAuthenticated } = useAuth();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ file, sessionId }: { file: File; sessionId: string }) =>
			authApiClient.uploadFile(
				file,
				sessionId,
				isAuthenticated ? getAccessToken : undefined,
			),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["documents"] });
		},
	});
}

export function useSendMessage() {
	const { getAccessToken, isAuthenticated } = useAuth();

	return useMutation({
		mutationFn: ({
			question,
			sessionId,
			history,
		}: {
			question: string;
			sessionId: string;
			history: ChatMessage[];
		}) =>
			authApiClient.sendMessage(
				question,
				sessionId,
				history,
				isAuthenticated ? getAccessToken : undefined,
			),
	});
}

export function useDeleteSession() {
	const { getAccessToken, isAuthenticated } = useAuth();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (sessionId: string) =>
			authApiClient.deleteSession(
				sessionId,
				isAuthenticated ? getAccessToken : undefined,
			),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["documents"] });
		},
	});
}

export function useHealthCheck() {
	const { getAccessToken, isAuthenticated } = useAuth();

	return useQuery({
		queryKey: ["health"],
		queryFn: () =>
			authApiClient.getHealth(isAuthenticated ? getAccessToken : undefined),
		retry: 1,
		staleTime: 30 * 1000, // 30 seconds
	});
}
