import { describe, expect, it } from 'vitest';
import {
	combineReservations,
	mergeSlots,
	overlappingSlots,
	reservationSlots,
	type Slot
} from './slots.util';

const at = (hour: number) => new Date(Date.UTC(2026, 11, 12, hour));
const slot = (from: number, to: number, bands: string[], modes: string[]): Slot => ({
	startDateTime: at(from),
	endDateTime: at(to),
	bands,
	modes
});
const hours = (slots: Slot[]) =>
	slots.map((s) => [s.startDateTime.getUTCHours(), s.endDateTime.getUTCHours(), s.bands, s.modes]);

describe('reservationSlots', () => {
	it('treats a plain reservation as one slot', () => {
		expect(hours(reservationSlots(slot(10, 12, ['20m'], ['SSB'])))).toEqual([
			[10, 12, ['20m'], ['SSB']]
		]);
	});

	it('returns the slots of a merged reservation', () => {
		const slots = [slot(10, 12, ['20m'], ['SSB']), slot(16, 18, ['40m'], ['CW'])];
		expect(reservationSlots({ ...slot(10, 18, ['20m', '40m'], ['SSB', 'CW']), slots })).toBe(slots);
	});

	it('ignores an empty slot list', () => {
		expect(reservationSlots({ ...slot(10, 12, ['20m'], ['SSB']), slots: [] })).toHaveLength(1);
	});
});

describe('overlappingSlots', () => {
	const merged = {
		...slot(10, 18, ['20m', '40m'], ['SSB', 'CW']),
		slots: [slot(10, 12, ['20m'], ['SSB']), slot(16, 18, ['40m'], ['CW'])]
	};

	it('does not report the gap between slots as taken', () => {
		expect(overlappingSlots(merged, at(12), at(16))).toEqual([]);
	});

	it('returns only the slots that overlap', () => {
		expect(hours(overlappingSlots(merged, at(11), at(13)))).toEqual([[10, 12, ['20m'], ['SSB']]]);
	});
});

describe('mergeSlots', () => {
	it('joins touching slots with the same bands and modes', () => {
		const result = mergeSlots([slot(12, 14, ['20m'], ['SSB']), slot(10, 12, ['20m'], ['SSB'])]);
		expect(hours(result)).toEqual([[10, 14, ['20m'], ['SSB']]]);
	});

	it('compares bands and modes regardless of order', () => {
		const result = mergeSlots([
			slot(10, 12, ['20m', '40m'], ['SSB']),
			slot(12, 14, ['40m', '20m'], ['SSB'])
		]);
		expect(hours(result)).toEqual([[10, 14, ['20m', '40m'], ['SSB']]]);
	});

	it('keeps gaps and different bands or modes apart', () => {
		const result = mergeSlots([
			slot(10, 12, ['20m'], ['SSB']),
			slot(13, 14, ['20m'], ['SSB']),
			slot(12, 13, ['20m'], ['CW'])
		]);
		expect(hours(result)).toEqual([
			[10, 12, ['20m'], ['SSB']],
			[12, 13, ['20m'], ['CW']],
			[13, 14, ['20m'], ['SSB']]
		]);
	});

	it('joins slots that are separated in time order by other slots', () => {
		const result = mergeSlots([
			slot(10, 12, ['20m'], ['SSB']),
			slot(10, 12, ['40m'], ['CW']),
			slot(12, 14, ['20m'], ['SSB'])
		]);
		expect(hours(result)).toEqual([
			[10, 12, ['40m'], ['CW']],
			[10, 14, ['20m'], ['SSB']]
		]);
	});

	it('does not change the slots it was given', () => {
		const a = slot(10, 12, ['20m'], ['SSB']);
		mergeSlots([a, slot(12, 14, ['20m'], ['SSB'])]);
		expect(a.endDateTime).toEqual(at(12));
	});
});

describe('combineReservations', () => {
	it('spans all slots and lists every band and mode', () => {
		const result = combineReservations([
			slot(16, 18, ['40m'], ['CW']),
			slot(10, 12, ['20m'], ['SSB'])
		]);
		expect(result.startDateTime).toEqual(at(10));
		expect(result.endDateTime).toEqual(at(18));
		expect(result.bands).toEqual(['20m', '40m']);
		expect(result.modes).toEqual(['SSB', 'CW']);
		expect(hours(result.slots)).toEqual([
			[10, 12, ['20m'], ['SSB']],
			[16, 18, ['40m'], ['CW']]
		]);
	});

	it('needs no slots when the result is one time range', () => {
		const result = combineReservations([
			slot(10, 12, ['20m'], ['SSB']),
			slot(12, 14, ['20m'], ['SSB'])
		]);
		expect(result.slots).toEqual([]);
		expect(result.startDateTime).toEqual(at(10));
		expect(result.endDateTime).toEqual(at(14));
	});

	it('merges an already merged reservation with another one', () => {
		const merged = combineReservations([
			slot(10, 12, ['20m'], ['SSB']),
			slot(16, 18, ['40m'], ['CW'])
		]);
		const result = combineReservations([merged, slot(12, 14, ['20m'], ['SSB'])]);
		expect(hours(result.slots)).toEqual([
			[10, 14, ['20m'], ['SSB']],
			[16, 18, ['40m'], ['CW']]
		]);
	});
});
