import { useState, useEffect } from "react";
import {
	User,
	AuthState,
	LoginCredentials,
	SignupCredentials,
} from "../types/auth";

export const useAuth = () => {
	const [authState, setAuthState] = useState<AuthState>({
		user: null,
		isAuthenticated: false,
		isLoading: true,
	});

	useEffect(() => {
		// Check for saved user in localStorage
		const savedUser = localStorage.getItem("user");
		if (savedUser) {
			try {
				const user = JSON.parse(savedUser);
				setAuthState({
					user,
					isAuthenticated: true,
					isLoading: false,
				});
			} catch (error) {
				localStorage.removeItem("user");
				setAuthState({
					user: null,
					isAuthenticated: false,
					isLoading: false,
				});
			}
		} else {
			setAuthState({
				user: null,
				isAuthenticated: false,
				isLoading: false,
			});
		}
	}, []);

	const login = async (
		credentials: LoginCredentials,
	): Promise<{ success: boolean; error?: string }> => {
		try {
			// Simulate API call - replace with your backend integration
			await new Promise((resolve) => setTimeout(resolve, 1000));

			// Mock successful login
			const user: User = {
				id: Math.random().toString(36).substr(2, 9),
				email: credentials.email,
				name: credentials.email.split("@")[0],
				provider: "email",
			};

			localStorage.setItem("user", JSON.stringify(user));
			setAuthState({
				user,
				isAuthenticated: true,
				isLoading: false,
			});

			return { success: true };
		} catch (error) {
			return { success: false, error: "Invalid credentials" };
		}
	};

	const signup = async (
		credentials: SignupCredentials,
	): Promise<{ success: boolean; error?: string }> => {
		try {
			// Simulate API call - replace with your backend integration
			await new Promise((resolve) => setTimeout(resolve, 1000));

			// Mock successful signup
			const user: User = {
				id: Math.random().toString(36).substr(2, 9),
				email: credentials.email,
				name: credentials.name,
				provider: "email",
			};

			localStorage.setItem("user", JSON.stringify(user));
			setAuthState({
				user,
				isAuthenticated: true,
				isLoading: false,
			});

			return { success: true };
		} catch (error) {
			return { success: false, error: "Failed to create account" };
		}
	};

	const loginWithGoogle = async (): Promise<{
		success: boolean;
		error?: string;
	}> => {
		try {
			// Simulate Google OAuth - replace with your backend integration
			await new Promise((resolve) => setTimeout(resolve, 1500));

			// Mock successful Google login
			const user: User = {
				id: Math.random().toString(36).substr(2, 9),
				email: "user@gmail.com",
				name: "Google User",
				avatar:
					"https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2",
				provider: "google",
			};

			localStorage.setItem("user", JSON.stringify(user));
			setAuthState({
				user,
				isAuthenticated: true,
				isLoading: false,
			});

			return { success: true };
		} catch (error) {
			return { success: false, error: "Google login failed" };
		}
	};

	const logout = () => {
		localStorage.removeItem("user");
		setAuthState({
			user: null,
			isAuthenticated: false,
			isLoading: false,
		});
	};

	return {
		...authState,
		login,
		signup,
		loginWithGoogle,
		logout,
	};
};
