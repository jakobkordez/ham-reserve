import { HttpError, parseBody, route } from '$lib/server/http';
import { checkPassword, issueTokens } from '$lib/server/auth';
import { loginSchema } from '$lib/server/validation';

export const POST = route(async ({ request }) => {
	const { username, password } = await parseBody(request, loginSchema);
	const user = await checkPassword(username, password);
	if (!user) throw new HttpError(401);
	return issueTokens({ id: user.id, username: user.username });
});
