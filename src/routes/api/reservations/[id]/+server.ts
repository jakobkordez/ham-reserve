import { found, HttpError, objectId, parseBody, route } from '$lib/server/http';
import { requireAdmin, requireUser } from '$lib/server/auth';
import { updateReservationSchema } from '$lib/server/validation';
import { findOwnReservation } from '$lib/server/reservations';
import { Reservation } from '$lib/server/models';

export const GET = route(async ({ request, params }) => {
	requireUser(request);
	return found(await Reservation.findById(objectId(params.id)), 'Reservation');
});

export const PATCH = route(async ({ request, params }) => {
	const user = requireUser(request);
	const res = await findOwnReservation(objectId(params.id), user.id);
	// Its times, bands and modes are derived from its slots
	if (res.slots?.length) throw new HttpError(400, 'A merged reservation cannot be edited');
	const dto = await parseBody(request, updateReservationSchema);
	return Reservation.findByIdAndUpdate(res._id, dto, { returnDocument: 'after' });
});

export const DELETE = route(async ({ request, params }) => {
	await requireAdmin(request);
	const res = await Reservation.findByIdAndUpdate(
		objectId(params.id),
		{ $set: { isDeleted: true } },
		{ returnDocument: 'after' }
	);
	return found(res, 'Reservation');
});
