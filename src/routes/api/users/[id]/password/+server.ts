import { found, objectId, parseBody, route } from '$lib/server/http';
import { hashPassword, requireAdmin } from '$lib/server/auth';
import { setPasswordSchema } from '$lib/server/validation';
import { User } from '$lib/server/models';

export const PATCH = route(async ({ request, params }) => {
	await requireAdmin(request);
	const id = objectId(params.id);
	const { password } = await parseBody(request, setPasswordSchema);
	const user = await User.findByIdAndUpdate(
		id,
		{ password: await hashPassword(password), passwordResetRequired: true },
		{ returnDocument: 'after' }
	);
	return found(user, 'User');
});
