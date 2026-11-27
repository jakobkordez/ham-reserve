import { found, objectId, parseBody, route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { updateUserSchema } from '$lib/server/validation';
import { User } from '$lib/server/models';

export const GET = route(async ({ request, params }) => {
	await requireAdmin(request);
	return User.findById(objectId(params.id));
});

export const PATCH = route(async ({ request, params }) => {
	await requireAdmin(request);
	const id = objectId(params.id);
	const dto = await parseBody(request, updateUserSchema);
	return found(await User.findByIdAndUpdate(id, dto, { returnDocument: 'after' }), 'User');
});

export const DELETE = route(async ({ request, params }) => {
	await requireAdmin(request);
	const id = objectId(params.id);
	found(await User.findByIdAndUpdate(id, { $set: { isDeleted: true } }), 'User');
});
