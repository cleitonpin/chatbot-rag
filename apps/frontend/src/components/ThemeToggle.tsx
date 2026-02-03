import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

export const ThemeToggle: React.FC = () => {
	const { theme, toggleTheme } = useTheme();

	return (
		<button
			onClick={toggleTheme}
			className="p-2 rounded-lg transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 group"
			title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
		>
			<div className="relative w-5 h-5">
				<Sun
					className={`absolute inset-0 w-5 h-5 text-gray-600 dark:text-gray-400 transition-all duration-300 ${
						theme === "light"
							? "opacity-100 rotate-0 scale-100"
							: "opacity-0 rotate-90 scale-75"
					}`}
				/>
				<Moon
					className={`absolute inset-0 w-5 h-5 text-gray-600 dark:text-gray-400 transition-all duration-300 ${
						theme === "dark"
							? "opacity-100 rotate-0 scale-100"
							: "opacity-0 -rotate-90 scale-75"
					}`}
				/>
			</div>
		</button>
	);
};
