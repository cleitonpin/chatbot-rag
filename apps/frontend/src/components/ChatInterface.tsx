import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, FileText } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer/MarkdownRenderer";

interface Message {
	id: string;
	content: string;
	sender: "user" | "bot";
	timestamp: Date;
	documentReference?: {
		name: string;
		page?: number;
	};
}

interface ChatInterfaceProps {
	messages: Message[];
	onSendMessage: (message: string) => void;
	isLoading: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
	messages,
	onSendMessage,
	isLoading,
}) => {
	const [inputValue, setInputValue] = useState("");
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (inputValue.trim() && !isLoading) {
			onSendMessage(inputValue.trim());
			setInputValue("");
		}
	};

	const formatTime = (date: Date) => {
		return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
	};

	return (
		<div className="flex flex-col h-full">
			{/* Messages */}
			<div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
				{messages.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-full text-center space-y-4">
						<div className="p-6 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full">
							<Bot className="w-12 h-12 text-blue-600 dark:text-blue-400" />
						</div>
						<div>
							<h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
								Ready to help!
							</h3>
							<p className="text-gray-600 dark:text-gray-300 max-w-md">
								Upload your PDF documents and start asking questions. I'll help
								you find information quickly and accurately.
							</p>
						</div>
					</div>
				) : (
					<>
						{messages.map((message) => (
							<div
								key={message.id}
								className={`flex ${
									message.sender === "user" ? "justify-end" : "justify-start"
								}`}
							>
								<div
									className={`flex max-w-3xl ${
										message.sender === "user" ? "flex-row-reverse" : "flex-row"
									}`}
								>
									<div
										className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
											message.sender === "user"
												? "bg-gradient-to-br from-blue-500 to-purple-600 ml-2"
												: "bg-gray-200 dark:bg-gray-700 mr-2"
										}`}
									>
										{message.sender === "user" ? (
											<User className="w-4 h-4 text-white" />
										) : (
											<Bot className="w-4 h-4 text-gray-600 dark:text-gray-300" />
										)}
									</div>
									<div
										className={`px-4 py-3 rounded-2xl ${
											message.sender === "user"
												? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
												: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
										}`}
									>
										<MarkdownRenderer content={message.content} />
										{/* <p className="whitespace-pre-wrap">
                      {message.content}
                    </p> */}
										{message.documentReference && (
											<div className="mt-2 pt-2 border-t border-gray-300 dark:border-gray-600 opacity-80">
												<div className="flex items-center space-x-1 text-xs">
													<FileText className="w-3 h-3" />
													<span>
														Referenced from: {message.documentReference.name}
														{message.documentReference.page &&
															` (Page ${message.documentReference.page})`}
													</span>
												</div>
											</div>
										)}
										<div className="mt-1 text-xs opacity-70">
											{formatTime(message.timestamp)}
										</div>
									</div>
								</div>
							</div>
						))}
						{isLoading && (
							<div className="flex justify-start">
								<div className="flex max-w-3xl">
									<div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 mr-2">
										<Bot className="w-4 h-4 text-gray-600 dark:text-gray-300" />
									</div>
									<div className="px-4 py-3 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
										<div className="flex space-x-1">
											<div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"></div>
											<div
												className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
												style={{ animationDelay: "0.1s" }}
											></div>
											<div
												className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce"
												style={{ animationDelay: "0.2s" }}
											></div>
										</div>
									</div>
								</div>
							</div>
						)}
						<div ref={messagesEndRef} />
					</>
				)}
			</div>

			{/* Input */}
			<div className="border-t border-gray-200 dark:border-gray-700 p-4">
				<form onSubmit={handleSubmit} className="flex space-x-3">
					<input
						ref={inputRef}
						type="text"
						value={inputValue}
						onChange={(e) => setInputValue(e.target.value)}
						placeholder="Ask a question about your documents..."
						className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
						disabled={isLoading}
					/>
					<button
						type="submit"
						disabled={!inputValue.trim() || isLoading}
						className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
					>
						<Send className="w-5 h-5" />
					</button>
				</form>
			</div>
		</div>
	);
};
