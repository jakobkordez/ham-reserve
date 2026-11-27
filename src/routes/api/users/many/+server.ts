import { parseBody, route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { idListSchema } from '$lib/server/validation';
import { User } from '$lib/server/models';

export const POST = route(async ({ request }) => {
	await requireAdmin(request);
	const ids = await parseBody(request, idListSchema);
	return User.find({ _id: { $in: ids } });
});
