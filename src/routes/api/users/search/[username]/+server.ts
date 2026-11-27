import { found, route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { User } from '$lib/server/models';

export const GET = route(async ({ request, params }) => {
	await requireAdmin(request);
	const user = await User.findOne({ username: params.username, isDeleted: { $ne: true } });
	return found(user, 'User');
});
