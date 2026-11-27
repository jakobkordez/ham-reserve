import { found, objectId, route } from '$lib/server/http';
import { requireAdmin } from '$lib/server/auth';
import { findReservations } from '$lib/server/reservations';
import { User } from '$lib/server/models';

export const GET = route(async ({ request, params }) => {
	await requireAdmin(request);
	const id = objectId(params.id);
	found(await User.exists({ _id: id }), 'User');
	return findReservations({ userId: id });
});
