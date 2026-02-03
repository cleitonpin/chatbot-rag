import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { Elysia, t } from "elysia";
import { client } from "@/db";
import { optionalAuth } from "@/decorates/auth";
import { createQueryChain } from "@/decorates/retrievalChain";
import { AWS } from "@/services/aws/aws";
import uploadHandler from "../handlers/upload";

const formatChatHistory = (chatHistory: any[]) => {
	return chatHistory.map((message) => {
		if (message.sender === "user") {
			return new HumanMessage(message.content);
		}
		return new AIMessage(message.content);
	});
};

export const appRouter = new Elysia()
	.use(optionalAuth())
	.get("/", (context: any) => {
		const { user, isAuthenticated } = context;
		return {
			message: "ChatRAG API",
			user: isAuthenticated ? user?.email : null,
			authenticated: isAuthenticated,
		};
	})
	.post(
		"/chat",
		async ({ query, set, body }) => {
			const { question } = query;
			const { history, sessionId } = body;

			console.log("Recebendo pergunta:", question);
			if (!sessionId) {
				set.status = 400;
				return { error: "Session ID is required for chat." };
			}

			try {
				const chain = await createQueryChain(sessionId);

				const ragStream = await chain.stream({
					input: question,
					chat_history: formatChatHistory(history || []),
				});

				const stream = new ReadableStream({
					async start(controller) {
						try {
							for await (const chunk of ragStream) {
								if (chunk?.answer) {
									const encoded = new TextEncoder().encode(chunk.answer);
									controller.enqueue(encoded);
								}
							}

							console.log("Stream finalizado com sucesso.");
							controller.close();
						} catch (err) {
							console.error("Erro no stream:", err);
							controller.enqueue(
								new TextEncoder().encode("Erro ao processar."),
							);
							controller.close();
						}
					},
				});

				set.headers["Content-Type"] = "text/plain; charset=utf-8";
				set.headers["Transfer-Encoding"] = "chunked";
				return new Response(stream);
			} catch (error) {
				console.error("Erro ao processar a pergunta:", error);
				return new Response(
					"Desculpe, ocorreu um erro ao processar sua solicitação.",
					{
						status: 500,
						headers: { "Content-Type": "text/plain; charset=utf-8" },
					},
				);
			}

			// try {
			//   const stream = await chain.stream({
			//     input: question
			//   });

			//   for await (const chunk of stream) {
			//     if (chunk && typeof chunk.answer === 'string') {
			//       console.log(">>> Enviando chunk:", chunk.answer);
			//       yield chunk.answer;
			//     }
			//   }

			//   console.log("Stream finalizado.");
			// } catch (error) {
			//   console.error(">>> Erro no stream do LangChain:", error);
			//   yield "Desculpe, ocorreu um erro ao processar sua solicitação.";
			// }
		},
		{
			body: t.Object({
				history: t.Optional(
					t.Array(
						t.Object({
							id: t.String(),
							content: t.String(),
							sender: t.String(),
							timestamp: t.Any(),
						}),
					),
				),
				sessionId: t.String(),
			}),
			query: t.Object({
				question: t.String(),
			}),
		},
	)
	.post("/upload", uploadHandler, {
		body: t.Object({
			files: t.Union([
				t.Array(
					t.File({
						maxSize: 10 * 1024 * 1024, // 10 MB
					}),
				),
				t.File({
					maxSize: 10 * 1024 * 1024, // 10 MB
				}),
			]),
		}),
		query: t.Object({
			sessionId: t.String(),
		}),
	})
	.delete(
		"/session/:sessionId",
		async ({ params, set }) => {
			const { sessionId } = params;

			try {
				const collection = client.collection("embeddings");

				// Remove todos os documentos da sessão
				const deleteResult = await collection.deleteMany({
					sessionId: sessionId,
				});

				// Remove arquivos do S3 associados à sessão
				try {
					await AWS.deleteSessionFiles(sessionId);
				} catch (s3Error) {
					console.warn(
						`Aviso: Erro ao deletar arquivos S3 da sessão ${sessionId}:`,
						s3Error,
					);
					// Continua mesmo se falhar no S3
				}

				console.log(
					`✅ Sessão ${sessionId} limpa: ${deleteResult.deletedCount} documentos removidos`,
				);

				return {
					message: "Session cleaned successfully",
					deletedDocuments: deleteResult.deletedCount,
					sessionId,
				};
			} catch (error) {
				console.error(`❌ Erro ao limpar sessão ${sessionId}:`, error);
				set.status = 500;
				return { error: "Failed to clean session" };
			}
		},
		{
			params: t.Object({
				sessionId: t.String(),
			}),
		},
	);

export type AppRouter = typeof appRouter;
