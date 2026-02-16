import { betterAuth } from "better-auth";
import { jazzPlugin } from "jazz-tools/better-auth/auth/server";
import { JazzBetterAuthDatabaseAdapter } from "jazz-tools/better-auth/database-adapter";

const apiKey = process.env.JAZZ_API_KEY;

export const auth = betterAuth({
	database: JazzBetterAuthDatabaseAdapter({
		syncServer: `wss://cloud.jazz.tools/?key=${apiKey}`,
		accountID: process.env.JAZZ_WORKER_ACCOUNT_ID!,
		accountSecret: process.env.JAZZ_WORKER_ACCOUNT_SECRET!,
	}),
	emailAndPassword: {
		enabled: true,
	},
	plugins: [jazzPlugin()],
});
