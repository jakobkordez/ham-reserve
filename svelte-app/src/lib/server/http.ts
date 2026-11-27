import { json, type RequestEvent, type RequestHandler } from '@sveltejs/kit';
import type { z } from 'zod';
import { connectDb } from './db';

const STATUS_TEXT: Record<number, string> = {
	400: 'Bad Request',
	401: 'Unauthorized',
	403: 'Forbidden',
	404: 'Not Found',
	500: 'Internal Server Error'
};

/** Thrown from route code; turned into a `{ statusCode, message, error }` response like Nest did. */
export class HttpError extends Error {
	constructor(
		public status: number,
		public messages: string | string[] = STATUS_TEXT[status]
	) {
		super(Array.isArray(messages) ? messages.join(', ') : messages);
	}
}

/**
 * Wraps a route: connects to the DB, serializes the return value as JSON
 * and turns thrown errors into JSON error responses.
 */
export function route(fn: (event: RequestEvent) => Promise<unknown>): RequestHandler {
	return async (event) => {
		try {
			await connectDb();
			const result = await fn(event);
			if (result instanceof Response) return result;
			if (result === undefined) return new Response(null);
			return json(result, { status: event.request.method === 'POST' ? 201 : 200 });
		} catch (err) {
			const httpErr = err instanceof HttpError ? err : new HttpError(500);
			if (!(err instanceof HttpError)) console.error(err);
			return json(
				{
					statusCode: httpErr.status,
					message: httpErr.messages,
					error: STATUS_TEXT[httpErr.status]
				},
				{ status: httpErr.status }
			);
		}
	};
}

/** Parses and validates a JSON body. Unknown keys are stripped. */
export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
	let data: unknown;
	try {
		data = await request.json();
	} catch {
		throw new HttpError(400, 'Invalid JSON body');
	}
	const result = schema.safeParse(data);
	if (!result.success) {
		throw new HttpError(
			400,
			result.error.issues.map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message))
		);
	}
	return result.data;
}

/** Validates a Mongo ObjectId route param / query value. */
export function objectId(value: string | null | undefined): string {
	if (!value || !/^[a-f\d]{24}$/i.test(value)) throw new HttpError(400, 'Invalid id format');
	return value;
}

/** Reads an optional date query param. */
export function dateParam(url: URL, name: string): Date | undefined {
	const value = url.searchParams.get(name);
	if (!value) return undefined;
	const date = new Date(value);
	if (isNaN(date.valueOf())) throw new HttpError(400, `Invalid date for ${name}`);
	return date;
}

/** Returns the document or throws 404. */
export function found<T>(doc: T, what: string): NonNullable<T> {
	if (!doc) throw new HttpError(404, `${what} not found`);
	return doc;
}
