import { describe, expect, it } from 'vitest';
import type { ReservationDoc } from './models';
import { summarizeLog } from './reservations';

const at = (hour: number) => new Date(Date.UTC(2026, 0, 10, hour));

function reservation(fields: Partial<ReservationDoc>): ReservationDoc {
	return {
		user: 'u',
		event: 'e',
		startDateTime: at(10),
		endDateTime: at(12),
		bands: ['20m'],
		modes: ['SSB'],
		isCancelled: false,
		createdAt: at(0),
		isDeleted: false,
		...fields
	};
}

const qso = (time: string, band: string, mode: string) => ({
	call: 'S50ABC',
	qso_date: '20260110',
	time_on: time,
	band,
	mode
});

describe('summarizeLog', () => {
	it('warns about QSOs outside a plain reservation', () => {
		const summary = summarizeLog(
			{ records: [qso('1030', '20m', 'SSB'), qso('0930', '20m', 'SSB'), qso('1100', '40m', 'CW')] },
			reservation({})
		);
		expect(summary.qso_count).toBe(3);
		expect(summary.warnings).toEqual([
			'2026-01-10 09:30 S50ABC Time before start of reservation',
			'2026-01-10 11:00 S50ABC Band 40m not reserved, Mode CW not reserved'
		]);
	});

	it('checks each QSO against the slot it falls in', () => {
		const merged = reservation({
			startDateTime: at(10),
			endDateTime: at(18),
			bands: ['20m', '40m'],
			modes: ['SSB', 'CW'],
			slots: [
				{ startDateTime: at(10), endDateTime: at(12), bands: ['20m'], modes: ['SSB'] },
				{ startDateTime: at(16), endDateTime: at(18), bands: ['40m'], modes: ['CW'] }
			]
		});
		const summary = summarizeLog(
			{
				records: [
					qso('1030', '20m', 'SSB'),
					qso('1700', '40m', 'CW'),
					qso('1700', '20m', 'CW'),
					qso('1400', '40m', 'CW'),
					qso('1900', '40m', 'CW')
				]
			},
			merged
		);
		expect(summary.bands).toEqual(['20M', '40M']);
		expect(summary.warnings).toEqual([
			'2026-01-10 17:00 S50ABC Band 20m not reserved',
			'2026-01-10 14:00 S50ABC Time between reserved slots',
			'2026-01-10 19:00 S50ABC Time after end of reservation'
		]);
	});
});
