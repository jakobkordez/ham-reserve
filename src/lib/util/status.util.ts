import type { Event } from '$lib/interfaces/event.interface';
import type { Reservation } from '$lib/interfaces/reservation.interface';
import { dayInMs, hourInMs } from './date.util';

/** Slovenian plural: [one, two, few (3-4), other], chosen by n mod 100. */
export function slPlural(n: number, forms: [string, string, string, string]) {
	const m = Math.abs(n) % 100;
	if (m === 1) return forms[0];
	if (m === 2) return forms[1];
	if (m === 3 || m === 4) return forms[2];
	return forms[3];
}

/** Duration in the accusative case, as used after "čez" (e.g. "čez 3 dni", "čez 2 uri"). */
export function formatIn(ms: number) {
	if (ms >= dayInMs) {
		const d = Math.floor(ms / dayInMs);
		return `${d} ${slPlural(d, ['dan', 'dneva', 'dni', 'dni'])}`;
	}
	if (ms >= hourInMs) {
		const h = Math.floor(ms / hourInMs);
		return `${h} ${slPlural(h, ['uro', 'uri', 'ure', 'ur'])}`;
	}
	return `${Math.max(1, Math.ceil(ms / 60_000))} min`;
}

/** Length of a reservation in hours, in the nominative case (e.g. "3 ure"). */
export function formatHours(start: Date, end: Date) {
	const h = Math.round((end.valueOf() - start.valueOf()) / hourInMs);
	return `${h} ${slPlural(h, ['ura', 'uri', 'ure', 'ur'])}`;
}

export type EventStatus = 'upcoming' | 'live' | 'ended' | 'open';

export function getEventStatus(event: Event, now: Date): EventStatus {
	if (event.fromDateTime && now < event.fromDateTime) return 'upcoming';
	if (event.toDateTime && now > event.toDateTime) return 'ended';
	if (!event.fromDateTime && !event.toDateTime) return 'open';
	return 'live';
}

export type ReservationStatus = 'upcoming' | 'live' | 'logged' | 'missing-log';

export function getReservationStatus(r: Reservation, now: Date): ReservationStatus {
	if (r.logSummary) return 'logged';
	if (now < r.startDateTime) return 'upcoming';
	if (now < r.endDateTime) return 'live';
	return 'missing-log';
}
