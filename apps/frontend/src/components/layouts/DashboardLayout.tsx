import { useState } from "react";
import { Outlet } from "react-router-dom";
import {
	Brain,
	MessageSquare,
	FileText,
	Settings,
	LogOut,
	Menu,
	X,
	User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuthNew";

export function DashboardLayout() {
	const { isAuthenticated, isLoading, user, logout } = useAuth();
	const [sidebarOpen, setSidebarOpen] = useState(false);

	if (isLoading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	// if (!isAuthenticated) {
	//   return <Navigate to="/" replace />
	// }

	const navigation = [
		{ name: "Chat", href: "/app/chat", icon: MessageSquare, current: true },
		{
			name: "Documents",
			href: "/app/documents",
			icon: FileText,
			current: false,
		},
		{ name: "Settings", href: "/app/settings", icon: Settings, current: false },
	];

	return (
		<div className="min-h-screen bg-background">
			{/* Mobile sidebar */}
			<div
				className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? "" : "pointer-events-none"}`}
			>
				<div
					className={`fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity ${
						sidebarOpen ? "opacity-100" : "opacity-0"
					}`}
					onClick={() => setSidebarOpen(false)}
				/>

				<div
					className={`relative flex-1 flex flex-col max-w-xs w-full bg-card transition-transform transform ${
						sidebarOpen ? "translate-x-0" : "-translate-x-full"
					}`}
				>
					<div className="absolute top-0 right-0 -mr-12 pt-2">
						<Button
							variant="ghost"
							size="icon"
							className="text-muted-foreground hover:text-foreground"
							onClick={() => setSidebarOpen(false)}
						>
							<X className="h-6 w-6" />
						</Button>
					</div>

					<div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
						<div className="flex-shrink-0 flex items-center px-4">
							<Brain className="h-8 w-8 text-primary" />
							<span className="ml-2 text-xl font-bold">ChatRAG</span>
						</div>
						<nav className="mt-8 px-4 space-y-1">
							{navigation.map((item) => (
								<a
									key={item.name}
									href={item.href}
									className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
										item.current
											? "bg-primary text-primary-foreground"
											: "text-muted-foreground hover:text-foreground hover:bg-accent"
									}`}
								>
									<item.icon className="mr-3 h-5 w-5" />
									{item.name}
								</a>
							))}
						</nav>
					</div>
				</div>
			</div>

			{/* Static sidebar for desktop */}
			<div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
				<Card className="flex-1 flex flex-col min-h-0 border-r rounded-none">
					<div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
						<div className="flex items-center flex-shrink-0 px-4">
							<Brain className="h-8 w-8 text-primary" />
							<span className="ml-2 text-xl font-bold">ChatRAG</span>
						</div>
						<nav className="mt-8 flex-1 px-4 space-y-1">
							{navigation.map((item) => (
								<a
									key={item.name}
									href={item.href}
									className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
										item.current
											? "bg-primary text-primary-foreground"
											: "text-muted-foreground hover:text-foreground hover:bg-accent"
									}`}
								>
									<item.icon className="mr-3 h-5 w-5" />
									{item.name}
								</a>
							))}
						</nav>
					</div>
				</Card>
			</div>

			{/* Main content */}
			<div className="md:pl-64 flex flex-col flex-1 h-screen overflow-hidden">
				{/* Top navigation */}
				<div className="sticky top-0 z-10 md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-background border-b border-border">
					<Button
						variant="ghost"
						size="icon"
						onClick={() => setSidebarOpen(true)}
					>
						<Menu className="h-6 w-6" />
					</Button>
				</div>

				{/* Desktop header */}
				<header className="hidden md:block bg-background border-b border-border px-6 py-4">
					<div className="flex justify-between items-center">
						<div>
							<h1 className="text-2xl font-semibold text-foreground">
								Dashboard
							</h1>
							<p className="text-muted-foreground">
								Welcome back, {user?.name}
							</p>
						</div>

						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									variant="ghost"
									className="relative h-8 w-8 rounded-full"
								>
									<Avatar className="h-8 w-8">
										<AvatarImage src={user?.picture} alt={user?.name} />
										<AvatarFallback>
											<User className="h-4 w-4" />
										</AvatarFallback>
									</Avatar>
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-56" align="end" forceMount>
								<DropdownMenuLabel className="font-normal">
									<div className="flex flex-col space-y-1">
										<p className="text-sm font-medium leading-none">
											{user?.name}
										</p>
										<p className="text-xs leading-none text-muted-foreground">
											{user?.email}
										</p>
									</div>
								</DropdownMenuLabel>
								<DropdownMenuSeparator />
								<DropdownMenuItem>
									<User className="mr-2 h-4 w-4" />
									<span>Profile</span>
								</DropdownMenuItem>
								<DropdownMenuItem>
									<Settings className="mr-2 h-4 w-4" />
									<span>Settings</span>
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem onClick={logout}>
									<LogOut className="mr-2 h-4 w-4" />
									<span>Log out</span>
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</header>

				{/* Page content */}
				<main className="flex-1 overflow-hidden h-0">
					<div className="h-full">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
}
