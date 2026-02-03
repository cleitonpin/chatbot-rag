import React from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "sonner";

import { AppRoutes } from "./routes";
import { ThemeProvider } from "./components/providers/theme-provider";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 5 * 60 * 1000, // 5 minutes
			retry: (failureCount, error: any) => {
				if (error?.status === 404) return false;
				if (error?.status === 401) return false;
				return failureCount < 3;
			},
		},
		mutations: {
			retry: false,
		},
	},
});

function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
				<BrowserRouter>
					<div className="min-h-screen bg-background text-foreground">
						<AppRoutes />
						<Toaster
							theme="dark"
							position="top-right"
							toastOptions={{
								className: "bg-card border-border text-card-foreground",
							}}
						/>
					</div>
				</BrowserRouter>
			</ThemeProvider>
			<ReactQueryDevtools initialIsOpen={false} />
		</QueryClientProvider>
	);
}

export default App;
