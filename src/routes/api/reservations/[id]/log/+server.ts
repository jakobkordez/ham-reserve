import { AdifParser, type SimpleAdif } from 'adif-parser-ts';
import { found, HttpError, objectId, route } from '$lib/server/http';
import { requireUser } from '$lib/server/auth';
import { findOwnReservation, summarizeLog } from '$lib/server/reservations';
import { Reservation } from '$lib/server/models';

export const GET = route(async ({ request, params }) => {
	requireUser(request);
	const res = found(await Reservation.findById(objectId(params.id)), 'Reservation');
	if (!res.adiFile) throw new HttpError(404, 'Log not found');
	return new Response(res.adiFile, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
});

export const POST = route(async ({ request, params }) => {
	const user = requireUser(request);
	const id = objectId(params.id);

	const file = (await request.formData()).get('file');
	if (!(file instanceof File)) throw new HttpError(400, 'File missing');
	const text = await file.text();

	let adif: SimpleAdif;
	try {
		adif = AdifParser.parseAdi(text);
		if (!adif?.records) throw new Error();
	} catch {
		throw new HttpError(400, 'Invalid ADIF file');
	}

	const res = await findOwnReservation(id, user.id);
	return Reservation.findByIdAndUpdate(
		id,
		{ $set: { adiFile: text, logSummary: summarizeLog(adif, res) } },
		{ returnDocument: 'after' }
	);
});
