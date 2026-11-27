import mongoose from 'mongoose';
import { env } from '$env/dynamic/private';

// Serverless instances are reused between requests, so keep one connection per instance.
let connection: Promise<typeof mongoose> | null = null;

export function connectDb() {
	if (!connection) {
		if (!env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
		connection = mongoose.connect(env.MONGODB_URI, { maxPoolSize: 5 }).catch((err) => {
			connection = null;
			throw err;
		});
	}
	return connection;
}
