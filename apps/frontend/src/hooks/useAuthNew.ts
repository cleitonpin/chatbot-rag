import { useEffect, useState } from "react";

export interface User {
	id: string;
	email: string;
	name: string;
	picture?: string;
	email_verified?: boolean;
}

// Hook de autenticação simples - substituir por Firebase depois
export const useAuth = () => {
	const [user, setUser] = useState<User | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<Error | null>(null);
	const [isAuthenticated, setIsAuthenticated] = useState(false);

	useEffect(() => {
		// Verificar se há usuário logado no localStorage
		const savedUser = localStorage.getItem("user");
		if (savedUser) {
			try {
				const userData = JSON.parse(savedUser);
				setUser(userData);
				setIsAuthenticated(true);
			} catch (error) {
				console.error("Error parsing saved user:", error);
				localStorage.removeItem("user");
			}
		}
	}, []);

	const login = async () => {
		try {
			setIsLoading(true);
			setError(null);

			// Simular login - substituir por Firebase
			const mockUser: User = {
				id: "1",
				email: "demo@example.com",
				name: "Demo User",
				picture: "https://via.placeholder.com/150",
				email_verified: true,
			};

			localStorage.setItem("user", JSON.stringify(mockUser));
			setUser(mockUser);
			setIsAuthenticated(true);
		} catch (error) {
			console.error("Login error:", error);
			setError(error as Error);
			throw error;
		} finally {
			setIsLoading(false);
		}
	};

	const loginWithGoogle = async () => {
		try {
			setIsLoading(true);
			setError(null);

			// Simular login com Google - substituir por Firebase
			const mockUser: User = {
				id: "1",
				email: "demo@gmail.com",
				name: "Demo User (Google)",
				picture: "https://via.placeholder.com/150",
				email_verified: true,
			};

			localStorage.setItem("user", JSON.stringify(mockUser));
			setUser(mockUser);
			setIsAuthenticated(true);
		} catch (error) {
			console.error("Google login error:", error);
			setError(error as Error);
			throw error;
		} finally {
			setIsLoading(false);
		}
	};

	const signup = async () => {
		// Mesmo que login por enquanto
		return login();
	};

	const logout = () => {
		localStorage.removeItem("user");
		setUser(null);
		setIsAuthenticated(false);
		setError(null);
	};

	const getAccessToken = async () => {
		// Retornar token fake por enquanto - substituir por Firebase
		if (!isAuthenticated) return null;
		return "fake-token-replace-with-firebase";
	};

	return {
		user,
		isAuthenticated,
		isLoading,
		error,
		login,
		loginWithGoogle,
		signup,
		logout,
		getAccessToken,
	};
};
