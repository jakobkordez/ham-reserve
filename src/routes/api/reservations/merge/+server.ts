import { parseBody, route } from '$lib/server/http';
import { requireUser } from '$lib/server/auth';
import { mergeReservationsSchema } from '$lib/server/validation';
import { mergeReservations } from '$lib/server/reservations';

export const POST = route(async ({ request }) => {
	const user = requireUser(request);
	const { ids } = await parseBody(request, mergeReservationsSchema);
	return mergeReservations(ids, user.id);
});
