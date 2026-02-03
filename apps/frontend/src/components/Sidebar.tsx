import React from "react";
import {
	FileText,
	MessageSquare,
	Settings,
	Menu,
	X,
	LogIn,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { UserProfile } from "./UserProfile";
import { User } from "../types/auth";

interface Document {
	id: string;
	name: string;
	size: number;
	status: "uploading" | "processing" | "ready" | "error";
	uploadedAt: Date;
}

interface Conversation {
	id: string;
	title: string;
	lastMessage: string;
	timestamp: Date;
	messageCount: number;
}

interface SidebarProps {
	documents: Document[];
	conversations: Conversation[];
	user: User | null;
	activeConversation?: string;
	onSelectConversation: (id: string) => void;
	onNewConversation: () => void;
	onLogin: () => void;
	onLogout: () => void;
	isOpen: boolean;
	onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
	documents,
	conversations,
	user,
	activeConversation,
	onSelectConversation,
	onNewConversation,
	onLogin,
	onLogout,
	isOpen,
	onToggle,
}) => {
	const readyDocuments = documents.filter((doc) => doc.status === "ready");

	return (
		<>
			{/* Mobile backdrop */}
			{isOpen && (
				<div
					className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
					onClick={onToggle}
				/>
			)}

			{/* Sidebar */}
			<div
				className={`fixed left-0 top-0 h-full w-80 bg-white border-r border-gray-200 z-50 transform transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${
					isOpen ? "translate-x-0" : "-translate-x-full"
				} dark:bg-gray-900 dark:border-gray-700`}
			>
				<div className="flex flex-col h-full">
					{/* Header */}
					<div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
						<div className="flex items-center space-x-3">
							<div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
								<FileText className="w-6 h-6 text-white" />
							</div>
							<div>
								<h1 className="text-lg font-bold text-gray-900 dark:text-white">
									QIChat
								</h1>
								<p className="text-xs text-gray-500 dark:text-gray-400">
									AI Document Assistant
								</p>
							</div>
						</div>
						<button
							onClick={onToggle}
							className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg lg:hidden"
						>
							<X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
						</button>
					</div>

					{/* Content */}
					<div className="flex-1 overflow-y-auto">
						{/* New Chat Button */}
						<div className="p-4">
							<button
								onClick={onNewConversation}
								className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
							>
								<MessageSquare className="w-5 h-5" />
								<span>New Chat</span>
							</button>
						</div>

						{/* Documents Section */}
						<div className="px-4 pb-4">
							<h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
								<FileText className="w-4 h-4 mr-2" />
								Documents ({readyDocuments.length})
							</h3>
							{readyDocuments.length === 0 ? (
								<p className="text-sm text-gray-500 dark:text-gray-400 italic">
									No documents uploaded yet
								</p>
							) : (
								<div className="space-y-2">
									{readyDocuments.slice(0, 5).map((doc) => (
										<div
											key={doc.id}
											className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
										>
											<div className="flex items-center space-x-2">
												<div className="w-2 h-2 bg-green-500 rounded-full"></div>
												<span className="text-sm font-medium text-gray-900 dark:text-white truncate">
													{doc.name}
												</span>
											</div>
										</div>
									))}
									{readyDocuments.length > 5 && (
										<p className="text-xs text-gray-500 text-center">
											+{readyDocuments.length - 5} more documents
										</p>
									)}
								</div>
							)}
						</div>

						{/* Conversations Section */}
						<div className="px-4 pb-4">
							<h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
								<MessageSquare className="w-4 h-4 mr-2" />
								Recent Chats ({conversations.length})
							</h3>
							{conversations.length === 0 ? (
								<p className="text-sm text-gray-500 dark:text-gray-400 italic">
									No conversations yet
								</p>
							) : (
								<div className="space-y-2">
									{conversations.map((conversation) => (
										<button
											key={conversation.id}
											onClick={() => onSelectConversation(conversation.id)}
											className={`w-full text-left p-3 rounded-lg border transition-colors duration-200 ${
												activeConversation === conversation.id
													? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
													: "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
											}`}
										>
											<h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
												{conversation.title}
											</h4>
											<p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
												{conversation.lastMessage}
											</p>
											<div className="flex justify-between items-center mt-2">
												<span className="text-xs text-gray-400 dark:text-gray-500">
													{conversation.messageCount} messages
												</span>
												<span className="text-xs text-gray-400 dark:text-gray-500">
													{conversation.timestamp.toLocaleDateString()}
												</span>
											</div>
										</button>
									))}
								</div>
							)}
						</div>
					</div>

					{/* Footer */}
					<div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-2">
						{user ? (
							<div className="space-y-2">
								<UserProfile user={user} onLogout={onLogout} />
								<div className="flex justify-end">
									<ThemeToggle />
								</div>
							</div>
						) : (
							<div className="space-y-2">
								<button
									onClick={onLogin}
									className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
								>
									<LogIn className="w-4 h-4" />
									<span>Sign In</span>
								</button>
								<div className="flex items-center justify-between">
									<button className="flex items-center space-x-2 px-3 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200">
										<Settings className="w-4 h-4" />
										<span className="text-sm">Settings</span>
									</button>
									<ThemeToggle />
								</div>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Mobile menu button */}
			<button
				onClick={onToggle}
				className="fixed top-4 left-4 z-30 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 lg:hidden"
			>
				<Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
			</button>
		</>
	);
};
