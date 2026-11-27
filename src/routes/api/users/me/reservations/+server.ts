import { dateParam, found, objectId, route } from '$lib/server/http';
import { requireUser } from '$lib/server/auth';
import { findReservations } from '$lib/server/reservations';
import { User } from '$lib/server/models';

export const GET = route(async ({ request, url }) => {
	const { id } = requireUser(request);
	const event = url.searchParams.get('event');
	const eventId = event ? objectId(event) : undefined;
	found(await User.exists({ _id: id }), 'User');

	return findReservations({
		userId: id,
		eventId,
		fromDateTime: dateParam(url, 'start'),
		toDateTime: dateParam(url, 'end')
	});
});
