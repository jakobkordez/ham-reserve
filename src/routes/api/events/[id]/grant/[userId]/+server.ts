import { objectId, route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { Event } from '$lib/server/models';

export const GET = route(async ({ request, params }) => {
	await requireAdmin(request);
	const id = objectId(params.id);
	const userId = objectId(params.userId);
	return Event.findByIdAndUpdate(id, { $addToSet: { access: userId } }, { returnDocument: 'after' });
});
