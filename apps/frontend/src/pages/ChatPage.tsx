import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import {
	Send,
	Upload,
	FileText,
	Trash2,
	Plus,
	Bot,
	User,
	Paperclip,
	Menu,
	X,
} from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { apiClient, type ChatMessage, type UploadResponse } from "@/lib/api";
import { generateSessionId, formatFileSize } from "@/lib/utils";
import { useSessionCleanup } from "@/hooks/useSessionCleanup";
import { useAuth } from "@/hooks/useAuthNew";

interface Document {
	id: string;
	name: string;
	size: number;
	status: "uploading" | "processing" | "ready" | "error";
	uploadedAt: Date;
}

const acceptedFileTypes = [
	"application/pdf",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"text/plain",
	"text/csv",
	"application/json",
];

export function ChatPage() {
	const { user, isAuthenticated } = useAuth();
	const [messages, setMessages] = useState<ChatMessage[]>([
		{
			id: "1",
			content:
				"👋 Olá! Sou seu assistente de documentos. Faça upload de arquivos PDF e comece a fazer perguntas sobre o conteúdo!",
			sender: "bot",
			timestamp: new Date(),
		},
	]);
	const [input, setInput] = useState("");
	const [documents, setDocuments] = useState<Document[]>([]);
	const [sessionId, setSessionId] = useState<string>(() => {
		return localStorage.getItem("chatSessionId") || generateSessionId();
	});
	const [isStreaming, setIsStreaming] = useState(false);
	const [sidebarOpen, setSidebarOpen] = useState(true);

	const messagesEndRef = useRef<HTMLDivElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	useSessionCleanup({
		sessionId,
		isAuthenticated: isAuthenticated || false,
		apiBaseUrl: "http://localhost:3000",
	});

	useEffect(() => {
		localStorage.setItem("chatSessionId", sessionId);
	}, [sessionId]);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);

	const uploadMutation = useMutation({
		mutationFn: (files: File[]) => apiClient.uploadFile(files, sessionId),
		onSuccess: (data: UploadResponse, files: File[]) => {
			const uploadedFileNames = files.map((f) => f.name);
			setDocuments((prev) =>
				prev.map((doc) =>
					uploadedFileNames.includes(doc.name) && doc.status === "uploading"
						? { ...doc, status: "ready" }
						: doc,
				),
			);
			toast.success(`${data.files.join(", ")} uploaded successfully!`);
		},
		onError: (error: Error, files: File[]) => {
			const uploadedFileNames = files.map((f) => f.name);
			setDocuments((prev) =>
				prev.map((doc) =>
					uploadedFileNames.includes(doc.name) && doc.status === "uploading"
						? { ...doc, status: "error" }
						: doc,
				),
			);
			toast.error(`Failed to upload files: ${error.message}`);
		},
	});

	const chatMutation = useMutation({
		mutationFn: (question: string) =>
			apiClient.sendMessage(question, sessionId, messages),
		onError: (error: Error) => {
			toast.error(`Chat error: ${error.message}`);
			setIsStreaming(false);
		},
	});

	const handleFileUpload = (files: FileList) => {
		const newFiles = Array.from(files).filter((file) => {
			if (!acceptedFileTypes.includes(file.type)) {
				toast.error(`File type not supported: ${file.name}`);
				return false;
			}
			if (file.size > 15 * 1024 * 1024) {
				// 15MB limit
				toast.error(`File too large (max 15MB): ${file.name}`);
				return false;
			}
			return true;
		});

		if (newFiles.length === 0) return;

		const newDocuments: Document[] = newFiles.map((file) => ({
			id: Math.random().toString(36).substr(2, 9),
			name: file.name,
			size: file.size,
			status: "uploading",
			uploadedAt: new Date(),
		}));

		setDocuments((prev) => [...prev, ...newDocuments]);
		uploadMutation.mutate(newFiles);
	};

	const handleSendMessage = async (messageText: string) => {
		if (!messageText.trim() || isStreaming) return;

		const userMessage: ChatMessage = {
			id: Math.random().toString(36).substr(2, 9),
			content: messageText,
			sender: "user",
			timestamp: new Date(),
		};

		setMessages((prev) => [...prev, userMessage]);
		setInput("");
		setIsStreaming(true);

		const botMessageId = Math.random().toString(36).substr(2, 9);
		const initialBotMessage: ChatMessage = {
			id: botMessageId,
			content: "",
			sender: "bot",
			timestamp: new Date(),
		};

		setMessages((prev) => [...prev, initialBotMessage]);

		try {
			const response = await chatMutation.mutateAsync(messageText);

			if (!response.body) {
				throw new Error("No response body");
			}

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let done = false;

			while (!done) {
				const { value, done: readerDone } = await reader.read();
				done = readerDone;
				const chunk = decoder.decode(value, { stream: true });

				if (chunk) {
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
			console.error("Chat error:", error);
			setMessages((prev) =>
				prev.map((msg) =>
					msg.id === botMessageId
						? {
								...msg,
								content: "Desculpe, ocorreu um erro ao processar sua mensagem.",
							}
						: msg,
				),
			);
		} finally {
			setIsStreaming(false);
		}
	};

	const handleNewSession = () => {
		const newSessionId = generateSessionId();
		setSessionId(newSessionId);
		setMessages([
			{
				id: "1",
				content:
					"👋 Nova sessão iniciada! Faça upload de documentos e comece a conversar.",
				sender: "bot",
				timestamp: new Date(),
			},
		]);
		setDocuments([]);
		toast.success("Nova sessão iniciada!");
	};

	const removeDocument = (id: string) => {
		setDocuments((prev) => prev.filter((doc) => doc.id !== id));
	};

	const readyDocuments = documents.filter((doc) => doc.status === "ready");

	return (
		<div className="flex w-full overflow-hidden" style={{ height: "100vh" }}>
			<div
				className={`${sidebarOpen ? "w-80" : "w-0"} transition-all duration-300 border-r border-border bg-card/50 flex flex-col overflow-hidden`}
			>
				<div className="p-4 border-b border-border">
					<div className="flex items-center justify-between mb-4">
						<h2 className="text-lg font-semibold">Documents</h2>
						<Button size="sm" onClick={() => fileInputRef.current?.click()}>
							<Plus className="h-4 w-4 mr-2" />
							Upload
						</Button>
					</div>

					<input
						ref={fileInputRef}
						type="file"
						accept=".pdf,.txt,.docx,.csv,.json"
						multiple
						className="hidden"
						onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
					/>

					{!isAuthenticated && (
						<div className="mb-4 p-3 bg-muted/50 rounded-lg">
							<p className="text-xs text-muted-foreground">
								<span className="font-medium">Guest Session:</span>{" "}
								{sessionId.slice(0, 8)}...
							</p>
							<Button
								variant="outline"
								size="sm"
								onClick={handleNewSession}
								className="mt-2 h-7 text-xs"
							>
								New Session
							</Button>
						</div>
					)}
				</div>

				<div className="flex-1 overflow-y-auto p-4 space-y-3">
					{documents.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground gap-4">
							<FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
							<p className="text-sm">No documents uploaded</p>
							<p className="text-xs">Upload PDFs to get started</p>
							<Button
								className="mt-8"
								size="sm"
								onClick={() => fileInputRef.current?.click()}
							>
								<Plus className="h-4 w-4 mr-2" />
								Upload
							</Button>
						</div>
					) : (
						documents.map((doc) => (
							<Card key={doc.id} className="p-3">
								<div className="flex items-start justify-between">
									<div className="flex-1 min-w-0">
										<div className="flex items-center gap-2 mb-1 justify-between">
											<FileText className="h-4 w-4 text-primary flex-shrink-0" />
											<h3 className="text-sm font-medium truncate">
												{doc.name}
											</h3>
											{doc.status === "error" && (
												<X
													size="sm"
													className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-destructive"
													onClick={() => removeDocument(doc.id)}
												/>
											)}
										</div>
										<p className="text-xs text-muted-foreground">
											{formatFileSize(doc.size)}
										</p>
										<div className="flex items-center gap-2 mt-2">
											{doc.status === "uploading" && (
												<>
													<LoadingSpinner size="sm" />
													<span className="text-xs text-muted-foreground">
														Uploading...
													</span>
												</>
											)}
											{doc.status === "ready" && (
												<span className="text-xs text-green-600">Ready</span>
											)}
											{doc.status === "error" && (
												<span className="text-xs text-destructive">Error</span>
											)}
										</div>
									</div>
									{doc.status === "ready" && (
										<Button
											variant="ghost"
											size="icon"
											className="h-6 w-6 text-muted-foreground hover:text-destructive"
											onClick={() => removeDocument(doc.id)}
										>
											<Trash2 className="h-3 w-3" />
										</Button>
									)}
								</div>
							</Card>
						))
					)}
				</div>
			</div>

			<div className="flex-1 flex flex-col min-h-0 overflow-hidden">
				<div className="p-4 border-b border-border bg-card/30 flex-shrink-0">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<Button
								variant="ghost"
								size="icon"
								onClick={() => setSidebarOpen(!sidebarOpen)}
								className="text-muted-foreground hover:text-foreground"
							>
								<Menu className="h-5 w-5" />
							</Button>
							<div>
								<h1 className="text-xl font-semibold">Chat Assistant</h1>
								<p className="text-sm text-muted-foreground">
									{readyDocuments.length > 0
										? `${readyDocuments.length} document${readyDocuments.length > 1 ? "s" : ""} ready`
										: "Upload documents to start chatting"}
								</p>
							</div>
						</div>
						{readyDocuments.length === 0 && (
							<Button onClick={() => fileInputRef.current?.click()}>
								<Upload className="h-4 w-4 mr-2" />
								Upload PDF
							</Button>
						)}
					</div>
				</div>

				<div className="flex-1 overflow-y-auto p-4 space-y-4">
					{messages.map((message) => (
						<div
							key={message.id}
							className={`flex gap-3 ${
								message.sender === "user" ? "justify-end" : "justify-start"
							}`}
						>
							{message.sender === "bot" && (
								<div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
									<Bot className="h-4 w-4 text-primary" />
								</div>
							)}

							<div
								className={`max-w-[70%] p-3 rounded-lg ${
									message.sender === "user"
										? "bg-primary text-primary-foreground"
										: "bg-muted"
								}`}
							>
								<div className="text-sm prose prose-invert max-w-none">
									<ReactMarkdown
										components={{
											code({
												node,
												inline,
												className,
												children,
												...props
											}: any) {
												const match = /language-(\w+)/.exec(className || "");
												return !inline && match ? (
													<SyntaxHighlighter
														style={oneDark}
														language={match[1]}
														PreTag="div"
														className="rounded-md text-xs"
														{...props}
													>
														{String(children).replace(/\n$/, "")}
													</SyntaxHighlighter>
												) : (
													<code
														className="bg-muted px-1 py-0.5 rounded text-xs font-mono"
														{...props}
													>
														{children}
													</code>
												);
											},
											h1: ({ children }) => (
												<h1 className="text-lg font-bold mb-2">{children}</h1>
											),
											h2: ({ children }) => (
												<h2 className="text-base font-bold mb-2">{children}</h2>
											),
											h3: ({ children }) => (
												<h3 className="text-sm font-bold mb-1">{children}</h3>
											),
											p: ({ children }) => (
												<p className="mb-2 last:mb-0">{children}</p>
											),
											ul: ({ children }) => (
												<ul className="list-disc list-inside mb-2 space-y-1">
													{children}
												</ul>
											),
											ol: ({ children }) => (
												<ol className="list-decimal list-inside mb-2 space-y-1">
													{children}
												</ol>
											),
											li: ({ children }) => (
												<li className="text-sm">{children}</li>
											),
											strong: ({ children }) => (
												<strong className="font-semibold">{children}</strong>
											),
											em: ({ children }) => (
												<em className="italic">{children}</em>
											),
											a: ({ children, href }) => (
												<a
													href={href}
													className="text-primary hover:underline"
													target="_blank"
													rel="noopener noreferrer"
												>
													{children}
												</a>
											),
											blockquote: ({ children }) => (
												<blockquote className="border-l-4 border-primary/50 pl-4 italic my-2">
													{children}
												</blockquote>
											),
										}}
									>
										{message.content}
									</ReactMarkdown>
								</div>
								<div className="text-xs opacity-70 mt-1">
									{message.timestamp.toLocaleTimeString()}
								</div>
							</div>

							{message.sender === "user" && (
								<div className="flex-shrink-0 w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
									<User className="h-4 w-4" />
								</div>
							)}
						</div>
					))}

					{isStreaming && (
						<div className="flex gap-3 justify-start">
							<div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
								<Bot className="h-4 w-4 text-primary" />
							</div>
							<div className="bg-muted p-3 rounded-lg">
								<LoadingSpinner size="sm" />
							</div>
						</div>
					)}

					<div ref={messagesEndRef} />
				</div>

				{/* Input area */}
				<div className="p-4 border-t border-border bg-card/30">
					<form
						onSubmit={(e) => {
							e.preventDefault();
							handleSendMessage(input);
						}}
						className="flex gap-2"
					>
						<div className="flex-1 relative">
							<Input
								value={input}
								onChange={(e) => setInput(e.target.value)}
								placeholder={
									readyDocuments.length > 0
										? "Ask about your documents..."
										: "Upload documents first to start chatting..."
								}
								disabled={isStreaming || readyDocuments.length === 0}
								className="pr-10"
							/>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								className="absolute right-1 top-1 h-8 w-8"
								onClick={() => fileInputRef.current?.click()}
							>
								<Paperclip className="h-4 w-4" />
							</Button>
						</div>
						<Button
							type="submit"
							disabled={
								!input.trim() || isStreaming || readyDocuments.length === 0
							}
						>
							{isStreaming ? (
								<LoadingSpinner size="sm" />
							) : (
								<Send className="h-4 w-4" />
							)}
						</Button>
					</form>
				</div>
			</div>
		</div>
	);
}
