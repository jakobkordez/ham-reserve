import { z } from 'zod';
import { isValidPhoneNumber } from 'libphonenumber-js';

const callsign = z.string().regex(/^[A-Z\d]+\d+[A-Z]+$/, 'Invalid callsign');
const dateString = z.string().refine((s) => !isNaN(Date.parse(s)), 'Invalid date');
const nonEmptyStrings = z.array(z.string().min(1)).min(1);
const password = z.string().min(6);

// Users
export const createUserSchema = z.object({
	username: callsign,
	password,
	name: z.string().min(3),
	email: z.email().nullish(),
	phone: z.string().refine((p) => isValidPhoneNumber(p), 'Invalid phone number').nullish()
});
export const updateUserSchema = createUserSchema.omit({ username: true, password: true }).partial();
export const setPasswordSchema = z.object({ password });
export const changePasswordSchema = z.object({ oldPassword: z.string(), newPassword: password });
export const loginSchema = z.object({ username: z.string(), password: z.string() });
export const idListSchema = z.array(z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id format'));

// Events
export const createEventSchema = z.object({
	callsign,
	description: z.string().nullish(),
	fromDateTime: dateString.nullish(),
	toDateTime: dateString.nullish(),
	isPrivate: z.boolean().nullish()
});
export const updateEventSchema = createEventSchema.partial();

// Reservations
export const createReservationSchema = z.object({
	startDateTime: dateString,
	endDateTime: dateString,
	modes: nonEmptyStrings,
	bands: nonEmptyStrings
});
export const updateReservationSchema = createReservationSchema.partial();
export const mergeReservationsSchema = z.object({ ids: idListSchema.min(2) });
