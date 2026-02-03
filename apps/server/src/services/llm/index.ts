import { ChatAnthropic } from "@langchain/anthropic";
import type { Embeddings } from "@langchain/core/embeddings";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import {
	ChatGoogleGenerativeAI,
	GoogleGenerativeAIEmbeddings,
} from "@langchain/google-genai";
import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";

export type LLMProvider = "ollama" | "google" | "openai" | "anthropic";
export type EmbeddingsProvider = "ollama" | "google" | "openai";

const DEFAULT_LLM_PROVIDER: LLMProvider =
	(process.env.LLM_PROVIDER as LLMProvider) || "ollama";
const DEFAULT_EMBEDDINGS_PROVIDER: EmbeddingsProvider =
	(process.env.EMBEDDINGS_PROVIDER as EmbeddingsProvider) || "ollama";

const LLM_CONFIGS = {
	ollama: {
		model: process.env.OLLAMA_MODEL || "llama3.2:3b",
		baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
		temperature: 0.7,
	},
	google: {
		model: process.env.GOOGLE_MODEL || "gemini-2.5-flash",
		apiKey: process.env.GEMINI_API_KEY,
		temperature: 0.6,
	},
	openai: {
		model: process.env.OPENAI_MODEL || "gpt-4o-mini",
		apiKey: process.env.OPENAI_API_KEY,
		temperature: 0.7,
	},
	anthropic: {
		model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
		apiKey: process.env.ANTHROPIC_API_KEY,
		temperature: 0.7,
	},
} as const;

const EMBEDDINGS_CONFIGS = {
	ollama: {
		model: process.env.OLLAMA_EMBEDDINGS_MODEL || "nomic-embed-text",
		baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
	},
	google: {
		model: "models/embedding-001",
		apiKey: process.env.GEMINI_API_KEY,
	},
	openai: {
		model: process.env.OPENAI_EMBEDDINGS_MODEL || "text-embedding-3-small",
		apiKey: process.env.OPENAI_API_KEY,
	},
} as const;

let llmInstance: BaseChatModel | null = null;
let embeddingsInstance: Embeddings | null = null;
let currentLLMProvider: LLMProvider | null = null;
let currentEmbeddingsProvider: EmbeddingsProvider | null = null;

export function createLLM(
	provider: LLMProvider = DEFAULT_LLM_PROVIDER,
): BaseChatModel {
	if (llmInstance && currentLLMProvider === provider) {
		return llmInstance;
	}

	console.log(`Inicializando LLM: ${provider}`);
	currentLLMProvider = provider;

	switch (provider) {
		case "ollama":
			llmInstance = new ChatOllama({
				model: LLM_CONFIGS.ollama.model,
				baseUrl: LLM_CONFIGS.ollama.baseUrl,
				temperature: LLM_CONFIGS.ollama.temperature,
			});
			break;

		case "google":
			if (!LLM_CONFIGS.google.apiKey) {
				throw new Error("GEMINI_API_KEY is required for Google LLM");
			}
			llmInstance = new ChatGoogleGenerativeAI({
				model: LLM_CONFIGS.google.model,
				apiKey: LLM_CONFIGS.google.apiKey,
				temperature: LLM_CONFIGS.google.temperature,
			});
			break;

		case "openai":
			if (!LLM_CONFIGS.openai.apiKey) {
				throw new Error("OPENAI_API_KEY is required for OpenAI LLM");
			}
			llmInstance = new ChatOpenAI({
				model: LLM_CONFIGS.openai.model,
				apiKey: LLM_CONFIGS.openai.apiKey,
				temperature: LLM_CONFIGS.openai.temperature,
			});
			break;

		case "anthropic":
			if (!LLM_CONFIGS.anthropic.apiKey) {
				throw new Error("ANTHROPIC_API_KEY is required for Anthropic LLM");
			}
			llmInstance = new ChatAnthropic({
				model: LLM_CONFIGS.anthropic.model,
				apiKey: LLM_CONFIGS.anthropic.apiKey,
				temperature: LLM_CONFIGS.anthropic.temperature,
			});
			break;

		default:
			throw new Error(`Unknown LLM provider: ${provider}`);
	}

	return llmInstance;
}

export function createEmbeddings(
	provider: EmbeddingsProvider = DEFAULT_EMBEDDINGS_PROVIDER,
): Embeddings {
	if (embeddingsInstance && currentEmbeddingsProvider === provider) {
		return embeddingsInstance;
	}

	console.log(`Inicializando Embeddings: ${provider}`);
	currentEmbeddingsProvider = provider;

	switch (provider) {
		case "ollama":
			embeddingsInstance = new OllamaEmbeddings({
				model: EMBEDDINGS_CONFIGS.ollama.model,
				baseUrl: EMBEDDINGS_CONFIGS.ollama.baseUrl,
			});
			break;

		case "google":
			if (!EMBEDDINGS_CONFIGS.google.apiKey) {
				throw new Error("GEMINI_API_KEY is required for Google Embeddings");
			}
			embeddingsInstance = new GoogleGenerativeAIEmbeddings({
				model: EMBEDDINGS_CONFIGS.google.model,
				apiKey: EMBEDDINGS_CONFIGS.google.apiKey,
			});
			break;

		case "openai":
			if (!EMBEDDINGS_CONFIGS.openai.apiKey) {
				throw new Error("OPENAI_API_KEY is required for OpenAI Embeddings");
			}
			embeddingsInstance = new OpenAIEmbeddings({
				model: EMBEDDINGS_CONFIGS.openai.model,
				apiKey: EMBEDDINGS_CONFIGS.openai.apiKey,
			});
			break;

		default:
			throw new Error(`Unknown Embeddings provider: ${provider}`);
	}

	return embeddingsInstance;
}

export { LLM_CONFIGS, EMBEDDINGS_CONFIGS };
