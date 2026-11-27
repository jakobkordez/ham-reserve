import type { SimpleAdif } from 'adif-parser-ts';
import { Reservation, type LogSummary, type ReservationDoc } from './models';
import { HttpError } from './http';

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

/** Active (not cancelled / deleted) reservations, optionally overlapping a time range. */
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

/** Summarizes an uploaded ADIF log and warns about QSOs outside the reservation. */
export function summarizeLog(adif: SimpleAdif, res: ReservationDoc): LogSummary {
	const reservedBands = new Set(res.bands.map((b) => b.toUpperCase()));
	const reservedModes = new Set(res.modes.map((m) => m.toUpperCase()));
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
		if (dateTime < minDate) minDate = dateTime;
		if (dateTime > maxDate) maxDate = dateTime;

		const lineWarning: string[] = [];
		if (isNaN(dateTime.valueOf())) lineWarning.push('Invalid date/time');
		if (dateTime > now) lineWarning.push('Time in the future');
		if (dateTime > res.endDateTime) lineWarning.push('Time after end of reservation');
		if (dateTime < res.startDateTime) lineWarning.push('Time before start of reservation');
		if (!reservedBands.has(band)) lineWarning.push(`Band ${qso.band} not reserved`);
		if (!reservedModes.has(mode)) lineWarning.push(`Mode ${qso.mode} not reserved`);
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
