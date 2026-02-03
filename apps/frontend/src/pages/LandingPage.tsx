import { useState } from "react";
import {
	Brain,
	FileText,
	MessageSquare,
	Zap,
	Shield,
	Users,
	ChevronRight,
	Menu,
	X,
	Github,
	ArrowRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuthNew";

export function LandingPage() {
	const { login, isAuthenticated, user } = useAuth();
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	const handleGetStarted = () => {
		if (isAuthenticated) {
			window.location.href = "/app/chat";
		} else {
			login();
		}
	};

	const features = [
		{
			icon: Brain,
			title: "AI-Powered Analysis",
			description:
				"Advanced AI understands your documents and provides intelligent insights",
		},
		{
			icon: FileText,
			title: "PDF Processing",
			description:
				"Upload and process PDF documents with automatic text extraction",
		},
		{
			icon: MessageSquare,
			title: "Natural Conversations",
			description:
				"Chat naturally about your documents as if talking to an expert",
		},
		{
			icon: Zap,
			title: "Lightning Fast",
			description:
				"Get instant responses powered by cutting-edge vector search",
		},
		{
			icon: Shield,
			title: "Secure & Private",
			description: "Your documents are encrypted and automatically cleaned up",
		},
		{
			icon: Users,
			title: "Session Management",
			description: "Organize conversations by sessions with automatic cleanup",
		},
	];

	return (
		<div className="min-h-screen bg-background">
			{/* Navigation */}
			<nav className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
				<div className="container mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex justify-between items-center h-16">
						<div className="flex items-center space-x-2">
							<Brain className="h-8 w-8 text-primary" />
							<span className="text-xl font-bold">ChatRAG</span>
						</div>

						{/* Desktop Navigation */}
						<div className="hidden md:flex items-center space-x-8">
							<a
								href="#features"
								className="text-muted-foreground hover:text-foreground transition-colors"
							>
								Features
							</a>
							<a
								href="#how-it-works"
								className="text-muted-foreground hover:text-foreground transition-colors"
							>
								How it Works
							</a>
							{isAuthenticated ? (
								<div className="flex items-center space-x-4">
									<span className="text-sm text-muted-foreground">
										Welcome, {user?.name}
									</span>
									<Button onClick={() => (window.location.href = "/app/chat")}>
										Go to App
									</Button>
								</div>
							) : (
								<div className="flex items-center space-x-4">
									<Button variant="ghost" onClick={login}>
										Sign In
									</Button>
									<Button onClick={login}>Get Started</Button>
								</div>
							)}
						</div>

						{/* Mobile menu button */}
						<div className="md:hidden">
							<Button
								variant="ghost"
								size="icon"
								onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
							>
								{mobileMenuOpen ? (
									<X className="h-5 w-5" />
								) : (
									<Menu className="h-5 w-5" />
								)}
							</Button>
						</div>
					</div>

					{/* Mobile Navigation */}
					{mobileMenuOpen && (
						<div className="md:hidden border-t border-border mt-2 pt-4 pb-4">
							<div className="space-y-4">
								<a
									href="#features"
									className="block text-muted-foreground hover:text-foreground"
								>
									Features
								</a>
								<a
									href="#how-it-works"
									className="block text-muted-foreground hover:text-foreground"
								>
									How it Works
								</a>
								{!isAuthenticated && (
									<div className="space-y-2 pt-4 border-t border-border">
										<Button
											variant="ghost"
											className="w-full justify-start"
											onClick={login}
										>
											Sign In
										</Button>
										<Button className="w-full" onClick={login}>
											Get Started
										</Button>
									</div>
								)}
							</div>
						</div>
					)}
				</div>
			</nav>

			{/* Hero Section */}
			<section className="relative py-20 lg:py-32">
				<div className="container mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center max-w-4xl mx-auto">
						<h1 className="text-4xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
							Chat with Your Documents
						</h1>
						<p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
							Upload PDFs and have natural conversations about their content.
							Powered by advanced AI for instant, accurate insights.
						</p>
						<div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
							<Button
								size="lg"
								onClick={handleGetStarted}
								className="text-lg px-8"
							>
								Start Chatting
								<ArrowRight className="ml-2 h-5 w-5" />
							</Button>
							<Button variant="outline" size="lg" className="text-lg px-8">
								<Github className="mr-2 h-5 w-5" />
								View on GitHub
							</Button>
						</div>
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section id="features" className="py-20 bg-muted/50">
				<div className="container mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center mb-16">
						<h2 className="text-3xl lg:text-4xl font-bold mb-4">
							Powerful Features
						</h2>
						<p className="text-xl text-muted-foreground max-w-2xl mx-auto">
							Everything you need to have meaningful conversations with your
							documents
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
						{features.map((feature, index) => (
							<Card
								key={index}
								className="border-border/50 hover:border-border transition-colors"
							>
								<CardHeader>
									<feature.icon className="h-12 w-12 text-primary mb-4" />
									<CardTitle>{feature.title}</CardTitle>
								</CardHeader>
								<CardContent>
									<CardDescription className="text-base">
										{feature.description}
									</CardDescription>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			{/* How it Works Section */}
			<section id="how-it-works" className="py-20">
				<div className="container mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center mb-16">
						<h2 className="text-3xl lg:text-4xl font-bold mb-4">
							How it Works
						</h2>
						<p className="text-xl text-muted-foreground max-w-2xl mx-auto">
							Get started in three simple steps
						</p>
					</div>

					<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
						<div className="text-center">
							<div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
								<span className="text-2xl font-bold text-primary">1</span>
							</div>
							<h3 className="text-xl font-semibold mb-4">Upload Documents</h3>
							<p className="text-muted-foreground">
								Simply drag and drop your PDF files. Our system will process and
								understand your content.
							</p>
						</div>

						<div className="text-center">
							<div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
								<span className="text-2xl font-bold text-primary">2</span>
							</div>
							<h3 className="text-xl font-semibold mb-4">Ask Questions</h3>
							<p className="text-muted-foreground">
								Type your questions naturally. Our AI will search through your
								documents for relevant information.
							</p>
						</div>

						<div className="text-center">
							<div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
								<span className="text-2xl font-bold text-primary">3</span>
							</div>
							<h3 className="text-xl font-semibold mb-4">Get Insights</h3>
							<p className="text-muted-foreground">
								Receive accurate, contextual answers with references to the
								source material.
							</p>
						</div>
					</div>
				</div>
			</section>

			{/* CTA Section */}
			<section className="py-20 bg-primary/5">
				<div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
					<h2 className="text-3xl lg:text-4xl font-bold mb-6">
						Ready to Transform Your Document Workflow?
					</h2>
					<p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
						Join thousands of users who are already having smarter conversations
						with their documents.
					</p>
					<Button size="lg" onClick={handleGetStarted} className="text-lg px-8">
						Get Started Free
						<ChevronRight className="ml-2 h-5 w-5" />
					</Button>
				</div>
			</section>

			{/* Footer */}
			<footer className="border-t border-border bg-muted/30">
				<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
					<div className="flex flex-col md:flex-row justify-between items-center">
						<div className="flex items-center space-x-2 mb-4 md:mb-0">
							<Brain className="h-6 w-6 text-primary" />
							<span className="text-lg font-semibold">ChatRAG</span>
						</div>
						<div className="text-sm text-muted-foreground">
							© 2024 ChatRAG. Built with ❤️ using modern technologies.
						</div>
					</div>
				</div>
			</footer>
		</div>
	);
}
