import { route } from '$lib/server/http';
import { requireUser } from '$lib/server/auth';
import { Event } from '$lib/server/models';

/** Currently running private events the user has access to. */
export const GET = route(async ({ request }) => {
	const { id } = requireUser(request);
	const now = new Date();
	return Event.find({
		$and: [
			{ $or: [{ fromDateTime: null }, { fromDateTime: { $lte: now } }] },
			{ $or: [{ toDateTime: null }, { toDateTime: { $gte: now } }] }
		],
		isDeleted: { $ne: true },
		isPrivate: true,
		access: id
	});
});
