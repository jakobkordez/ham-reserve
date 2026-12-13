import mongoose, { Schema, Types, type Model } from 'mongoose';

// Fields with this transform are left out of JSON responses
const hidden = { transform: () => undefined };

export interface UserDoc {
	username: string;
	password: string;
	passwordResetRequired: boolean;
	roles: ('user' | 'admin')[];
	name: string;
	email?: string | null;
	phone?: string | null;
	auth?: string; // bcrypt hash of the current refresh token signature
	createdAt: Date;
	isDeleted: boolean;
}

export interface EventDoc {
	callsign: string;
	description?: string | null;
	fromDateTime?: Date | null;
	toDateTime?: Date | null;
	isPrivate?: boolean | null;
	access: Types.ObjectId[];
	createdAt: Date;
	isDeleted: boolean;
}

export interface LogSummary {
	qso_count: number;
	bands: string[];
	modes: string[];
	first_qso_time: Date;
	last_qso_time: Date;
	warnings?: string[];
}

export interface ReservationSlotDoc {
	startDateTime: Date;
	endDateTime: Date;
	modes: string[];
	bands: string[];
}

export interface ReservationDoc {
	// Stored as plain id strings (not ObjectIds) in the existing data
	user: string;
	event: string;
	// For a merged reservation these span all of its slots
	startDateTime: Date;
	endDateTime: Date;
	modes: string[];
	bands: string[];
	/** Set on merged reservations: the time slots actually reserved. */
	slots?: ReservationSlotDoc[];
	/** Set on reservations that were merged into another one (and deleted). */
	mergedInto?: string;
	adiFile?: string;
	logSummary?: LogSummary;
	isCancelled: boolean;
	createdAt: Date;
	isDeleted: boolean;
}

const userSchema = new Schema<UserDoc>({
	username: { type: String, required: true },
	password: { type: String, required: true, ...hidden },
	passwordResetRequired: { type: Boolean, default: false },
	roles: { type: [{ type: String, enum: ['user', 'admin'] }], default: ['user'] },
	name: { type: String, required: true },
	email: String,
	phone: String,
	auth: { type: String, ...hidden },
	createdAt: { type: Date, required: true, default: Date.now },
	isDeleted: { type: Boolean, required: true, default: false }
});

const eventSchema = new Schema<EventDoc>({
	callsign: { type: String, required: true },
	description: String,
	fromDateTime: Date,
	toDateTime: Date,
	isPrivate: { type: Boolean, default: false },
	access: { type: [{ type: Schema.Types.ObjectId, ref: 'User' }], default: [] },
	createdAt: { type: Date, required: true, default: Date.now },
	isDeleted: { type: Boolean, required: true, default: false }
});

const reservationSchema = new Schema<ReservationDoc>({
	user: { type: String, required: true, index: true },
	event: { type: String, required: true, index: true },
	startDateTime: { type: Date, required: true },
	endDateTime: { type: Date, required: true },
	modes: { type: [String], required: true },
	bands: { type: [String], required: true },
	slots: {
		type: [
			new Schema<ReservationSlotDoc>(
				{
					startDateTime: { type: Date, required: true },
					endDateTime: { type: Date, required: true },
					modes: { type: [String], required: true },
					bands: { type: [String], required: true }
				},
				{ _id: false }
			)
		],
		default: undefined
	},
	mergedInto: String,
	adiFile: { type: String, ...hidden },
	logSummary: {
		type: new Schema(
			{
				qso_count: Number,
				bands: [String],
				modes: [String],
				first_qso_time: Date,
				last_qso_time: Date,
				warnings: [String]
			},
			{ _id: false }
		)
	},
	isCancelled: { type: Boolean, default: false },
	createdAt: { type: Date, required: true, default: Date.now },
	isDeleted: { type: Boolean, required: true, default: false }
});

// Replace models on dev-server hot reloads so schema edits take effect
function model<T>(name: string, schema: Schema<T>): Model<T> {
	if (mongoose.models[name]) mongoose.deleteModel(name);
	return mongoose.model<T>(name, schema);
}

export const User = model('User', userSchema);
export const Event = model('Event', eventSchema);
export const Reservation = model('Reservation', reservationSchema);
