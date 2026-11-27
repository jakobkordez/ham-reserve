import { HttpError, parseBody, route } from '$lib/server/http';
import { checkPassword, hashPassword, requireUser } from '$lib/server/auth';
import { changePasswordSchema } from '$lib/server/validation';
import { User } from '$lib/server/models';

export const PATCH = route(async ({ request }) => {
	const tokenUser = requireUser(request);
	const { oldPassword, newPassword } = await parseBody(request, changePasswordSchema);
	if (oldPassword === newPassword)
		throw new HttpError(400, 'New password must be different from old password');
	if (!(await checkPassword(tokenUser.username, oldPassword)))
		throw new HttpError(400, 'Invalid old password');

	const user = await User.findByIdAndUpdate(
		tokenUser.id,
		{ password: await hashPassword(newPassword), passwordResetRequired: false },
		{ returnDocument: 'after' }
	);
	if (!user) throw new HttpError(400, 'Napaka pri menjavi gesla');
	return user;
});
