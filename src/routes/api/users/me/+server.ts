import { found, parseBody, route } from '$lib/server/http';
import { requireUser } from '$lib/server/auth';
import { updateUserSchema } from '$lib/server/validation';
import { User } from '$lib/server/models';

export const GET = route(async ({ request }) => {
	const { id } = requireUser(request);
	return found(await User.findById(id), 'User');
});

export const PATCH = route(async ({ request }) => {
	const { id } = requireUser(request);
	const dto = await parseBody(request, updateUserSchema);
	return found(await User.findByIdAndUpdate(id, dto, { returnDocument: 'after' }), 'User');
});
