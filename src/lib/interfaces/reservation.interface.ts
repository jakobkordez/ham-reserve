import type { LogSummary } from './log-summary.interface';

export interface ReservationSlot {
	startDateTime: Date;
	endDateTime: Date;
	modes: string[];
	bands: string[];
}

export interface Reservation {
	_id: string;
	user: string;
	event: string;
	startDateTime: Date;
	endDateTime: Date;
	modes: string[];
	bands: string[];
	/** Set on merged reservations: the time slots actually reserved. */
	slots?: ReservationSlot[];
	/** Set on reservations that were merged into another one. */
	mergedInto?: string;
	logSummary?: LogSummary;
	createdAt: Date;
	isDeleted: boolean;
}
