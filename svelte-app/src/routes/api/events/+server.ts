import { HttpError, parseBody, route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { createEventSchema } from '$lib/server/validation';
import { Event } from '$lib/server/models';

const WEEK = 1000 * 60 * 60 * 24 * 7;

/** Public events running within a week of now. */
export const GET = route(async () => {
	const now = Date.now();
	const from = new Date(now - WEEK);
	const to = new Date(now + WEEK);
	return Event.find({
		$and: [
			{ $or: [{ fromDateTime: null }, { fromDateTime: { $lte: to } }] },
			{ $or: [{ toDateTime: null }, { toDateTime: { $gte: from } }] }
		],
		$nor: [{ isDeleted: true }, { isPrivate: true }]
	});
});

export const POST = route(async ({ request }) => {
	await requireAdmin(request);
	const dto = await parseBody(request, createEventSchema);
	if (dto.fromDateTime && dto.toDateTime && new Date(dto.fromDateTime) > new Date(dto.toDateTime))
		throw new HttpError(400, 'fromDateTime must be before toDateTime');

	return Event.create(dto);
});
