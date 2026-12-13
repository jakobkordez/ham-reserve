import type { SimpleAdif } from 'adif-parser-ts';
import { combineReservations, reservationSlots } from '$lib/util/slots.util';
import { Reservation, type LogSummary, type ReservationDoc } from './models';
import { HttpError } from './http';
import { isAdmin } from './auth';

/** Finds a reservation and checks that it belongs to the user. */
export async function findOwnReservation(id: string, userId: string) {
	const res = await Reservation.findById(id);
	if (!res) throw new HttpError(404, 'Reservation not found');
	if (res.user !== userId) throw new HttpError(403, 'Reservation not owned by user');
	return res;
}

interface ReservationFilter {
	fromDateTime?: Date;
	toDateTime?: Date;
	userId?: string;
	eventId?: string;
}

/**
 * Active (not cancelled / deleted) reservations, optionally overlapping a time range.
 * The range is matched against a reservation's full span; use `overlappingSlots` to tell
 * whether a merged reservation actually holds the time.
 */
export function findReservations({ fromDateTime, toDateTime, userId, eventId }: ReservationFilter) {
	return Reservation.find({
		$nor: [{ isDeleted: true }, { isCancelled: true }],
		$and: [
			userId ? { user: userId } : {},
			eventId ? { event: eventId } : {},
			fromDateTime ? { endDateTime: { $gt: fromDateTime } } : {},
			toDateTime ? { startDateTime: { $lt: toDateTime } } : {}
		]
	});
}

/**
 * Merges one operator's reservations into one, so a single log can be uploaded for all of them.
 * The earliest one is kept and takes over the time slots of the others, which are deleted.
 * Operators can merge their own reservations; admins can merge anyone's.
 */
export async function mergeReservations(ids: string[], userId: string) {
	const unique = Array.from(new Set(ids));
	if (unique.length < 2) throw new HttpError(400, 'Select at least two reservations to merge');

	const reservations = await Reservation.find({
		_id: { $in: unique },
		$nor: [{ isDeleted: true }, { isCancelled: true }]
	});
	if (reservations.length !== unique.length) throw new HttpError(404, 'Reservation not found');
	const owners = new Set(reservations.map((r) => r.user));
	// Only look the user up when the reservations aren't all theirs
	if ((owners.size > 1 || !owners.has(userId)) && !(await isAdmin(userId)))
		throw new HttpError(403, 'Reservation not owned by user');
	if (owners.size > 1)
		throw new HttpError(400, 'Only reservations of the same operator can be merged');
	if (new Set(reservations.map((r) => r.event)).size > 1)
		throw new HttpError(400, 'Only reservations for the same event can be merged');
	if (reservations.some((r) => r.logSummary || r.adiFile))
		throw new HttpError(400, 'Reservations with an uploaded log cannot be merged');

	reservations.sort((a, b) => a.startDateTime.valueOf() - b.startDateTime.valueOf());
	const [target, ...rest] = reservations;
	const { slots, ...span } = combineReservations(reservations);

	// Update the kept reservation first: if deleting the others then fails, they only duplicate it.
	const merged = await Reservation.findByIdAndUpdate(
		target._id,
		slots.length > 0 ? { $set: { ...span, slots } } : { $set: span, $unset: { slots: 1 } },
		{ returnDocument: 'after' }
	);
	await Reservation.updateMany(
		{ _id: { $in: rest.map((r) => r._id) } },
		{ $set: { isDeleted: true, mergedInto: target.id } }
	);
	return merged;
}

/** Summarizes an uploaded ADIF log and warns about QSOs outside the reservation. */
export function summarizeLog(adif: SimpleAdif, res: ReservationDoc): LogSummary {
	const slots = reservationSlots(res).map((s) => ({
		start: s.startDateTime,
		end: s.endDateTime,
		bands: new Set(s.bands.map((b) => b.toUpperCase())),
		modes: new Set(s.modes.map((m) => m.toUpperCase()))
	}));
	const warnings: string[] = [];

	const bands = new Set<string>();
	const modes = new Set<string>();
	const now = new Date();
	let minDate = now;
	let maxDate = new Date(0);
	for (const qso of adif.records ?? []) {
		const band = (qso.band ?? '').toUpperCase();
		const mode = (qso.mode ?? '').toUpperCase();
		bands.add(band);
		modes.add(mode);

		const rawDate = qso.qso_date ?? '';
		const rawTime = qso.time_on ?? '';
		const d = `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6)}`;
		const t = `${rawTime.slice(0, 2)}:${rawTime.slice(2, 4)}`;

		const dateTime = new Date(`${d}T${t}Z`);
		const valid = !isNaN(dateTime.valueOf());
		if (dateTime < minDate) minDate = dateTime;
		if (dateTime > maxDate) maxDate = dateTime;

		// Slots the QSO falls in; outside all of them, check bands and modes against every slot
		const active = slots.filter((s) => dateTime >= s.start && dateTime <= s.end);
		const scope = active.length > 0 ? active : slots;

		const lineWarning: string[] = [];
		if (!valid) lineWarning.push('Invalid date/time');
		if (dateTime > now) lineWarning.push('Time in the future');
		if (dateTime > res.endDateTime) lineWarning.push('Time after end of reservation');
		else if (dateTime < res.startDateTime) lineWarning.push('Time before start of reservation');
		else if (valid && active.length === 0) lineWarning.push('Time between reserved slots');
		if (!scope.some((s) => s.bands.has(band))) lineWarning.push(`Band ${qso.band} not reserved`);
		if (!scope.some((s) => s.modes.has(mode))) lineWarning.push(`Mode ${qso.mode} not reserved`);
		if (lineWarning.length > 0) warnings.push(`${d} ${t} ${qso.call} ${lineWarning.join(', ')}`);
	}

	return {
		qso_count: adif.records?.length ?? 0,
		bands: [...bands],
		modes: [...modes],
		first_qso_time: minDate,
		last_qso_time: maxDate,
		warnings
	};
}
