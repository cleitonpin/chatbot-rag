import "dotenv/config";
import "./db";
import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { errorHandling } from "./decorates/error";
import { appRouter } from "./routers";
import { scheduleRoutes } from "./routers/schedule";
import { AWS } from "./services/aws/aws";

const frontendOrigin = "http://localhost:5175"; // Ajuste conforme necessário

const app = new Elysia()
	.use(
		cors({
			// Usando uma função para validação explícita
			origin: (request: Request): boolean => {
				const origin = request.headers.get("origin");
				if (!origin) {
					// Permite requisições sem origem (ex: Postman, curl)
					return true;
				}
				// Compara a origem da requisição com a nossa variável
				if (origin === frontendOrigin) {
					console.log(`[CORS VALIDATION] A origem ${origin} foi PERMITIDA.`);
					return true;
				}
				console.error(`[CORS VALIDATION] A origem ${origin} foi REJEITADA.`);
				return false;
			},
			methods: ["GET", "POST", "OPTIONS"],
			allowedHeaders: ["Content-Type", "Authorization"],
			credentials: true,
		}),
	)
	.use(errorHandling)
	.use(appRouter)
	.use(scheduleRoutes)
	.listen({
		port: 3000,
		idleTimeout: 0,
	});

console.log(
	`🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`,
);

// Configura regra de expiração automática no S3 (1 dia para arquivos de sessão)
AWS.setupLifecycleRule().catch(console.error);
