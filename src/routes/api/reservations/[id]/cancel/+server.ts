import { objectId, route } from '$lib/server/http';
import { requireUser } from '$lib/server/auth';
import { findOwnReservation } from '$lib/server/reservations';
import { Reservation } from '$lib/server/models';

export const PATCH = route(async ({ request, params }) => {
	const user = requireUser(request);
	const res = await findOwnReservation(objectId(params.id), user.id);
	return Reservation.findByIdAndUpdate(
		res._id,
		{ $set: { isCancelled: true } },
		{ returnDocument: 'after' }
	);
});
