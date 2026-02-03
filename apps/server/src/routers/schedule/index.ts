import { scheduleSyncS3 } from "@/handlers/schedule/syncS3";
import { Elysia } from "elysia";

export const scheduleRoutes = (app: Elysia) =>
	app.group("/schedule", (app) => app.use(scheduleSyncS3));
