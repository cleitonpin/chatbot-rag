import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/hooks/useAuthNew";

export function AuthCallback() {
	const { isLoading, error, isAuthenticated } = useAuth();

	useEffect(() => {
		if (error) {
			console.error("Auth callback error:", error);
		}
	}, [error]);

	if (isLoading) {
		return (
			<div className="min-h-screen flex flex-col items-center justify-center">
				<LoadingSpinner size="lg" />
				<p className="mt-4 text-muted-foreground">
					Completing authentication...
				</p>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen flex flex-col items-center justify-center">
				<div className="text-center">
					<h1 className="text-2xl font-bold text-destructive mb-2">
						Authentication Error
					</h1>
					<p className="text-muted-foreground mb-4">{error.message}</p>
					<button
						onClick={() => (window.location.href = "/")}
						className="text-primary hover:underline"
					>
						Return to Home
					</button>
				</div>
			</div>
		);
	}

	if (isAuthenticated) {
		return <Navigate to="/app/chat" replace />;
	}

	return <Navigate to="/" replace />;
}
