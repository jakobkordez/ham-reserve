import { route } from '$lib/server/http';
import { requireUser, revokeTokens } from '$lib/server/auth';

export const GET = route(async ({ request }) => {
	await revokeTokens(requireUser(request).id);
});
