import { route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { Event } from '$lib/server/models';

export const GET = route(async ({ request }) => {
	await requireAdmin(request);
	return Event.find();
});
