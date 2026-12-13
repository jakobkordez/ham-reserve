/** A continuous time range with the bands and modes reserved for all of it. */
export interface Slot {
	startDateTime: Date;
	endDateTime: Date;
	bands: string[];
	modes: string[];
}

/** A reservation, or anything shaped like one. Merged reservations list their slots. */
export type SlotSource = Slot & { slots?: Slot[] | null };

/**
 * The time slots a reservation covers. A plain reservation is one slot; a merged one keeps
 * the slots it was made from, so it doesn't claim the gaps or band/mode pairs between them.
 */
export function reservationSlots(r: SlotSource): Slot[] {
	if (r.slots?.length) return r.slots;
	return [
		{ startDateTime: r.startDateTime, endDateTime: r.endDateTime, bands: r.bands, modes: r.modes }
	];
}

/** Slots of a reservation that overlap the range [from, to). */
export function overlappingSlots(r: SlotSource, from: Date, to: Date): Slot[] {
	return reservationSlots(r).filter(
		(s) => s.endDateTime.valueOf() > from.valueOf() && s.startDateTime.valueOf() < to.valueOf()
	);
}

const byTime = (a: Slot, b: Slot) =>
	a.startDateTime.valueOf() - b.startDateTime.valueOf() ||
	a.endDateTime.valueOf() - b.endDateTime.valueOf();

const unique = (values: string[]) => Array.from(new Set(values));

/** Sorts slots by time and joins the ones that touch or overlap and have the same bands and modes. */
export function mergeSlots(slots: Slot[]): Slot[] {
	const groups = new Map<string, Slot[]>();
	for (const s of slots) {
		const key = `${[...s.bands].sort().join(',')}|${[...s.modes].sort().join(',')}`;
		const copy = {
			startDateTime: s.startDateTime,
			endDateTime: s.endDateTime,
			bands: [...s.bands],
			modes: [...s.modes]
		};
		groups.set(key, [...(groups.get(key) ?? []), copy]);
	}

	const merged: Slot[] = [];
	for (const group of groups.values()) {
		group.sort(byTime);
		let current = group[0];
		for (const s of group.slice(1)) {
			if (s.startDateTime.valueOf() <= current.endDateTime.valueOf()) {
				if (s.endDateTime > current.endDateTime) current.endDateTime = s.endDateTime;
			} else {
				merged.push(current);
				current = s;
			}
		}
		merged.push(current);
	}
	return merged.sort(byTime);
}

/**
 * The reservation that merging the given ones produces. Start, end, bands and modes span all
 * slots; `slots` is empty when the result fits in a single time range.
 */
export function combineReservations(reservations: SlotSource[]) {
	const slots = mergeSlots(reservations.flatMap(reservationSlots));
	return {
		startDateTime: new Date(Math.min(...slots.map((s) => s.startDateTime.valueOf()))),
		endDateTime: new Date(Math.max(...slots.map((s) => s.endDateTime.valueOf()))),
		bands: unique(slots.flatMap((s) => s.bands)),
		modes: unique(slots.flatMap((s) => s.modes)),
		slots: slots.length > 1 ? slots : []
	};
}
