import { objectId, parseBody, route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { updateEventSchema } from '$lib/server/validation';
import { Event } from '$lib/server/models';

export const GET = route(async ({ params }) => Event.findById(objectId(params.id)));

export const PATCH = route(async ({ request, params }) => {
	await requireAdmin(request);
	const id = objectId(params.id);
	const dto = await parseBody(request, updateEventSchema);
	return Event.findByIdAndUpdate(id, dto, { returnDocument: 'after' });
});

export const DELETE = route(async ({ request, params }) => {
	await requireAdmin(request);
	const id = objectId(params.id);
	return Event.findByIdAndUpdate(id, { $set: { isDeleted: true } }, { returnDocument: 'after' });
});
