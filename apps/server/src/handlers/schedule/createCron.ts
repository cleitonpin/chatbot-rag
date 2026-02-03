import { cron } from "@elysiajs/cron";

export const CustomPatterns = {
	EVERY_DAY_AT_10AM_AND_4PM: "0 10,16 * * *",
	EVERY_20_MINUTES: "*/20 * * * *",
};

export const createCron = (name: string, pattern: string, run: () => any) => {
	return cron({
		name,
		pattern,
		timezone: "America/Sao_Paulo",
		run,
	});
};
