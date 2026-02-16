"use client";

import { JazzReactProvider } from "jazz-tools/react";
import { AuthProvider } from "jazz-tools/better-auth/auth/react";
import { CanvasAccount } from "@/lib/schema";
import { betterAuthClient } from "@/lib/auth-client";

const apiKey = process.env.NEXT_PUBLIC_JAZZ_API_KEY;

export function JazzWrapper({ children }: { children: React.ReactNode }) {
	return (
		<JazzReactProvider
			sync={{
				peer: `wss://cloud.jazz.tools/?key=${apiKey}`,
			}}
			AccountSchema={CanvasAccount}
		>
			<AuthProvider betterAuthClient={betterAuthClient}>
				{children}
			</AuthProvider>
		</JazzReactProvider>
	);
}
