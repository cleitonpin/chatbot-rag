import { Elysia } from "elysia";

export interface AuthUser {
	id: string;
	email: string;
	name?: string;
	picture?: string;
	email_verified?: boolean;
	[key: string]: any;
}

export const auth = (options: { required?: boolean } = {}) => {
	return new Elysia({ name: "auth" })
		.derive(({ headers }) => {
			const authHeader = headers.authorization;
			let user: AuthUser | null = null;
			let isAuthenticated = false;

			if (authHeader && authHeader.startsWith("Bearer ")) {
				const token = authHeader.substring(7);

				try {
					if (token && token !== "fake-token-replace-with-firebase") {
						user = {
							id: "demo-user-id",
							email: "demo@example.com",
							name: "Demo User",
							picture: "https://via.placeholder.com/150",
							email_verified: true,
						};
						isAuthenticated = true;
					} else if (token === "fake-token-replace-with-firebase") {
						user = {
							id: "dev-user",
							email: "dev@localhost.com",
							name: "Development User",
							email_verified: true,
						};
						isAuthenticated = true;
					}
				} catch (error) {
					console.log("Token verification failed:", error);
				}
			}

			return {
				user,
				isAuthenticated,
			};
		})
		.macro(({ onBeforeHandle }) => ({
			requireAuth() {
				onBeforeHandle(({ user, isAuthenticated, set }) => {
					if (!isAuthenticated || !user) {
						set.status = 401;
						return { error: "Unauthorized" };
					}
				});
			},
		}));
};
export const optionalAuth = () => auth({ required: false });
export const requireAuth = () => auth({ required: true });
