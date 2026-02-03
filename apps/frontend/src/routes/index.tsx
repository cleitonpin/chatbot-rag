import { Routes, Route, Navigate } from "react-router-dom";

import { LandingPage } from "@/pages/LandingPage";
import { ChatPage } from "@/pages/ChatPage";
import { AuthCallback } from "@/pages/AuthCallback";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";

export function AppRoutes() {
	return (
		<Routes>
			{/* Public routes */}
			<Route path="/" element={<LandingPage />} />
			<Route path="/auth/callback" element={<AuthCallback />} />

			{/* Protected routes */}
			<Route path="/app" element={<DashboardLayout />}>
				<Route index element={<Navigate to="/app/chat" replace />} />
				<Route path="chat" element={<ChatPage />} />
			</Route>

			{/* Direct chat route for development */}
			<Route path="/chat" element={<ChatPage />} />

			{/* Catch all route */}
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}
