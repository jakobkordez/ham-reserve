import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '$env/dynamic/private';
import { User } from './models';
import { HttpError } from './http';

export interface TokenUser {
	id: string;
	username: string;
}

export interface LoginResponse {
	accessToken: string;
	refreshToken: string;
}

type Expiry = jwt.SignOptions['expiresIn'];

function secret(name: 'JWT_ACCESS_SECRET' | 'JWT_REFRESH_SECRET'): string {
	const value = env[name];
	if (!value) throw new Error(`${name} is not set`);
	return value;
}

function bearerToken(request: Request): string {
	const match = request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i);
	if (!match) throw new HttpError(401);
	return match[1];
}

function verify(token: string, key: string): TokenUser {
	try {
		const payload = jwt.verify(token, key, { algorithms: ['HS256'] }) as jwt.JwtPayload;
		if (typeof payload.sub !== 'string' || typeof payload.username !== 'string') throw new Error();
		return { id: payload.sub, username: payload.username };
	} catch {
		throw new HttpError(401);
	}
}

/** Requires a valid access token. */
export function requireUser(request: Request): TokenUser {
	return verify(bearerToken(request), secret('JWT_ACCESS_SECRET'));
}

/** Whether the user has the admin role. */
export async function isAdmin(userId: string): Promise<boolean> {
	const user = await User.findById(userId);
	return !!user?.roles?.includes('admin');
}

/** Requires a valid access token belonging to an admin. */
export async function requireAdmin(request: Request): Promise<TokenUser> {
	const tokenUser = requireUser(request);
	if (!(await isAdmin(tokenUser.id))) throw new HttpError(403, 'Forbidden resource');
	return tokenUser;
}

/** Requires the refresh token that was most recently issued to the user. */
export async function requireRefreshToken(request: Request): Promise<TokenUser> {
	const token = bearerToken(request);
	const tokenUser = verify(token, secret('JWT_REFRESH_SECRET'));
	const user = await User.findById(tokenUser.id);
	if (!user?.auth || !(await bcrypt.compare(token.split('.')[2], user.auth))) throw new HttpError(401);
	return tokenUser;
}

/** Returns the user if the username and password match, otherwise `null`. */
export async function checkPassword(username: string, password: string) {
	const user = await User.findOne({ username, isDeleted: { $ne: true } });
	if (!user || !(await bcrypt.compare(password, user.password))) return null;
	return user;
}

export function hashPassword(password: string): Promise<string> {
	return bcrypt.hash(password, 10);
}

/** Issues a new token pair and stores the refresh token hash (invalidating older refresh tokens). */
export async function issueTokens(user: TokenUser): Promise<LoginResponse> {
	const payload = { sub: user.id, username: user.username };
	const accessToken = jwt.sign(payload, secret('JWT_ACCESS_SECRET'), {
		expiresIn: (env.JWT_ACCESS_EXPIRE || '5m') as Expiry
	});
	const refreshToken = jwt.sign(payload, secret('JWT_REFRESH_SECRET'), {
		expiresIn: (env.JWT_REFRESH_EXPIRE || '30d') as Expiry
	});

	const auth = await bcrypt.hash(refreshToken.split('.')[2], 10);
	await User.findByIdAndUpdate(user.id, { $set: { auth } });

	return { accessToken, refreshToken };
}

export async function revokeTokens(userId: string): Promise<void> {
	await User.findByIdAndUpdate(userId, { $unset: { auth: 1 } });
}
