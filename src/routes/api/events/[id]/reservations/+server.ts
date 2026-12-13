import { dateParam, HttpError, objectId, parseBody, route } from '$lib/server/http';
import { requireUser } from '$lib/server/auth';
import { createReservationSchema } from '$lib/server/validation';
import { findReservations } from '$lib/server/reservations';
import { Event, Reservation } from '$lib/server/models';
import { overlappingSlots } from '$lib/util/slots.util';

const HOUR = 60 * 60 * 1000;

export const GET = route(async ({ params, url }) =>
	findReservations({
		eventId: objectId(params.id),
		fromDateTime: dateParam(url, 'start'),
		toDateTime: dateParam(url, 'end')
	})
);

export const POST = route(async ({ request, params }) => {
	const user = requireUser(request);
	const eventId = objectId(params.id);
	const dto = await parseBody(request, createReservationSchema);

	const event = await Event.findById(eventId);
	if (!event) throw new HttpError(400, 'Event not found');
	if (!event.access.some((a) => a.equals(user.id))) throw new HttpError(400, 'Access not granted');

	const errors: string[] = [];

	// Round down to the hour
	const startDT = new Date(Math.floor(new Date(dto.startDateTime).valueOf() / HOUR) * HOUR);
	const endDT = new Date(Math.floor(new Date(dto.endDateTime).valueOf() / HOUR) * HOUR);

	if (startDT >= endDT) errors.push('Start time must be at least an hour before end time');
	if (event.fromDateTime && startDT < event.fromDateTime)
		errors.push(`Event starts at ${event.fromDateTime.toISOString()}`);
	if (event.toDateTime && endDT > event.toDateTime)
		errors.push(`Event ends at ${event.toDateTime.toISOString()}`);

	// Reject overlapping reservations for the same mode and band
	const overlapping = await findReservations({ eventId, fromDateTime: startDT, toDateTime: endDT });
	const bands = new Set(dto.bands);
	const modes = new Set(dto.modes);
	for (const r of overlapping) {
		for (const slot of overlappingSlots(r, startDT, endDT)) {
			for (const m of slot.modes) {
				if (!modes.has(m)) continue;
				for (const b of slot.bands) {
					if (bands.has(b))
						errors.push(
							`Mode ${m} on band ${b} is already reserved for ${slot.startDateTime.toISOString()} - ${slot.endDateTime.toISOString()}`
						);
				}
			}
		}
	}

	if (errors.length > 0) throw new HttpError(400, errors);

	return Reservation.create({ ...dto, event: eventId, user: user.id });
});
