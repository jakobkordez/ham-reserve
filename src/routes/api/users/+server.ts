import { HttpError, parseBody, route } from '$lib/server/http';
import { hashPassword, requireAdmin } from '$lib/server/auth';
import { createUserSchema } from '$lib/server/validation';
import { User } from '$lib/server/models';

export const GET = route(async ({ request }) => {
	await requireAdmin(request);
	return User.find({ isDeleted: { $ne: true } });
});

export const POST = route(async ({ request }) => {
	await requireAdmin(request);
	const dto = await parseBody(request, createUserSchema);
	if (await User.exists({ username: dto.username, isDeleted: { $ne: true } }))
		throw new HttpError(400, 'Username taken');

	return User.create({
		...dto,
		password: await hashPassword(dto.password),
		passwordResetRequired: true
	});
});
