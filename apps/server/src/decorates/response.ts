export const ResponseJson = (
	data: any,
	headers: any = { "Content-Type": "application/json" },
): Response => {
	return new Response(JSON.stringify(data), { headers });
};
