import React, { useState } from "react";
import { ChatInterface } from "./ChatInterface";
import { nanoid } from "nanoid";
// import axios from 'axios';

// A interface da mensagem já está no seu ChatInterface, mas é bom tê-la aqui também
interface Message {
	id: string;
	content: string;
	sender: "user" | "bot";
	timestamp: Date;
}

export const ChatPage: React.FC<{ sessionId: string }> = ({ sessionId }) => {
	const [messages, setMessages] = useState<Message[]>([
		{
			id: nanoid(),
			content: "Bem-vindo ao chat! Como posso ajudar você hoje?",
			sender: "bot",
			timestamp: new Date(),
		},
	]);
	const [isLoading, setIsLoading] = useState(false);

	const handleSendMessage = async (messageText: string) => {
		setIsLoading(true);

		// 1. Adiciona a mensagem do usuário imediatamente para uma UI responsiva
		const userMessage: Message = {
			id: nanoid(),
			content: messageText,
			sender: "user",
			timestamp: new Date(),
		};
		setMessages((prev) => [...prev, userMessage]);

		// 2. Prepara a mensagem do bot que será preenchida pelo stream
		const botMessageId = nanoid();
		const initialBotMessage: Message = {
			id: botMessageId,
			content: "",
			sender: "bot",
			timestamp: new Date(),
		};

		const historyForRequest = [...messages];
		setMessages((prev) => [...prev, initialBotMessage]);

		try {
			const response = await fetch(
				`http://localhost:3000/chat?question=${encodeURIComponent(messageText)}`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						history: historyForRequest,
						sessionId,
					}),
				},
			);

			console.log("Resposta do servidor:", response);

			if (!response.ok) {
				// Tenta ler o corpo do erro para uma mensagem mais clara
				const errorBody = await response.text();
				console.log("Erro do servidor:", errorBody);
				throw new Error(
					`Erro do servidor: ${response.status} ${response.statusText}. Detalhes: ${errorBody}`,
				);
			}

			if (!response.body) {
				throw new Error("A resposta do servidor não contém um corpo.");
			}

			// 4. Processa o stream
			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let done = false;
			console.log(response.body, ">>> response.body"); // Verifica se o corpo da resposta está correto
			while (!done) {
				console.log("Lendo novo pedaço do stream...");
				const { value, done: readerDone } = await reader.read();
				done = readerDone;
				const chunk = decoder.decode(value, { stream: true });

				if (chunk) {
					// Atualiza a mensagem do bot com o novo pedaço de texto
					setMessages((prev) =>
						prev.map((msg) =>
							msg.id === botMessageId
								? { ...msg, content: msg.content + chunk }
								: msg,
						),
					);
				}
			}
		} catch (error) {
			console.error("Erro ao buscar o stream de chat:", error);
			// Opcional: Adicionar uma mensagem de erro no chat
			setMessages((prev) =>
				prev.map((msg) =>
					msg.id === botMessageId
						? { ...msg, content: "Desculpe, ocorreu um erro." }
						: msg,
				),
			);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="h-full w-full flex flex-col bg-gray-900">
			<ChatInterface
				messages={messages}
				onSendMessage={handleSendMessage}
				isLoading={isLoading}
			/>
		</div>
	);
};
