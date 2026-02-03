import { Elysia } from "elysia";

export class UnauthorizedError extends Error {
	constructor() {
		super();
		this.message = "Unauthorized";
	}
}

export class UnprocessableEntityError extends Error {
	constructor() {
		super();
		this.message = "Unprocessable Entity";
	}
}

export const errorHandling = (app: Elysia) =>
	app
		.error({
			UNAUTHORIZED: UnauthorizedError,
			UNPROCESSABLE_ENTITY: UnprocessableEntityError,
		})
		.onError(({ code, error, set }) => {
			switch (code) {
				case "UNAUTHORIZED": {
					set.status = 401;
					break;
				}
				case "NOT_FOUND": {
					set.status = 404;
					break;
				}
				case "PARSE": {
					set.status = 400;
					break;
				}
				case "UNPROCESSABLE_ENTITY": {
					set.status = 422;
					break;
				}
			}
			return error instanceof Error ? error.message : "An error occurred";
		});
