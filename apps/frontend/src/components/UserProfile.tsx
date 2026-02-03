import React, { useState } from "react";
import { User, LogOut, Settings, ChevronDown } from "lucide-react";
import { User as UserType } from "../types/auth";

interface UserProfileProps {
	user: UserType;
	onLogout: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, onLogout }) => {
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);

	return (
		<div className="relative">
			<button
				onClick={() => setIsDropdownOpen(!isDropdownOpen)}
				className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 w-full"
			>
				<div className="flex-shrink-0">
					{user.avatar ? (
						<img
							src={user.avatar}
							alt={user.name}
							className="w-8 h-8 rounded-full object-cover"
						/>
					) : (
						<div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
							<User className="w-4 h-4 text-white" />
						</div>
					)}
				</div>
				<div className="flex-1 text-left">
					<p className="text-sm font-medium text-gray-900 dark:text-white truncate">
						{user.name}
					</p>
					<p className="text-xs text-gray-500 dark:text-gray-400 truncate">
						{user.email}
					</p>
				</div>
				<ChevronDown
					className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
						isDropdownOpen ? "rotate-180" : ""
					}`}
				/>
			</button>

			{isDropdownOpen && (
				<>
					<div
						className="fixed inset-0 z-10"
						onClick={() => setIsDropdownOpen(false)}
					/>
					<div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20">
						<div className="p-2 space-y-1">
							<button className="w-full flex items-center space-x-2 px-3 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200">
								<Settings className="w-4 h-4" />
								<span className="text-sm">Settings</span>
							</button>
							<button
								onClick={onLogout}
								className="w-full flex items-center space-x-2 px-3 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-200"
							>
								<LogOut className="w-4 h-4" />
								<span className="text-sm">Sign Out</span>
							</button>
						</div>
					</div>
				</>
			)}
		</div>
	);
};
