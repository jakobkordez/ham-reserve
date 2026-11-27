import { route } from '$lib/server/http';
import { issueTokens, requireRefreshToken } from '$lib/server/auth';

export const GET = route(async ({ request }) => issueTokens(await requireRefreshToken(request)));
