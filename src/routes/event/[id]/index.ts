import type { Event } from '$lib/interfaces/event.interface';
import type { Reservation } from '$lib/interfaces/reservation.interface';
import { hourInMs } from '$lib/util/date.util';
import { reservationSlots } from '$lib/util/slots.util';

export function clampDate(date: Date, event: Event): Date {
	const minDate = event.fromDateTime ?? event.createdAt;
	const maxDate = event.toDateTime;
	if (date < minDate) return minDate;
	if (maxDate && date > maxDate) return maxDate;
	return date;
}

export function mapReservations(
	reservations: Reservation[] | undefined,
	bands: string[],
	modes: string[],
	date: Date
): (Set<string> | null)[][] {
	const freeTable = bands.map(() =>
		new Array<Set<string> | null>(24)
			.fill(null)
			.map(() => (reservations == undefined ? null : new Set<string>()))
	);

	if (!reservations) return freeTable;

	const dateV = date.valueOf() / hourInMs;

	for (const slot of reservations.flatMap(reservationSlots)) {
		if (!modes.some((m) => slot.modes.includes(m))) continue;

		const start = Math.max(Math.floor(slot.startDateTime.valueOf() / hourInMs), dateV);
		const end = Math.min(Math.ceil(slot.endDateTime.valueOf() / hourInMs), dateV + 24);

		for (let i = start; i < end; ++i) {
			const timeI = i - dateV;
			if (timeI < 0 || timeI > 23) {
				console.error('Invalid hour', i);
				continue;
			}
			for (const band of slot.bands) {
				if (!bands.includes(band)) continue;
				for (const mode of slot.modes) {
					freeTable[bands.indexOf(band)][timeI]?.add(mode);
				}
			}
		}
	}

	return freeTable;
}
