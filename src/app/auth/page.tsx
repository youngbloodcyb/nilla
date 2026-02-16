"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { betterAuthClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export default function AuthPage() {
	const router = useRouter();
	const [isSignUp, setIsSignUp] = useState(false);
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [name, setName] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	async function handleSubmit(e: React.FormEvent) {
		e.preventDefault();
		setError("");
		setLoading(true);

		try {
			if (isSignUp) {
				await betterAuthClient.signUp.email(
					{
						email,
						password,
						name,
					},
					{
						onSuccess: () => {
							router.push("/");
						},
						onError: (ctx) => {
							setError(ctx.error.message);
						},
					},
				);
			} else {
				await betterAuthClient.signIn.email(
					{
						email,
						password,
					},
					{
						onSuccess: () => {
							router.push("/");
						},
						onError: (ctx) => {
							setError(ctx.error.message);
						},
					},
				);
			}
		} catch {
			setError("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center">
			<Card className="w-full max-w-sm">
				<CardHeader>
					<CardTitle>{isSignUp ? "Create account" : "Sign in"}</CardTitle>
					<CardDescription>
						{isSignUp
							? "Enter your details to get started"
							: "Enter your credentials to continue"}
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-4">
						{isSignUp && (
							<div className="space-y-2">
								<Label htmlFor="name">Name</Label>
								<Input
									id="name"
									type="text"
									value={name}
									onChange={(e) => setName(e.target.value)}
									required
								/>
							</div>
						)}
						<div className="space-y-2">
							<Label htmlFor="email">Email</Label>
							<Input
								id="email"
								type="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								required
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="password">Password</Label>
							<Input
								id="password"
								type="password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								required
								minLength={8}
							/>
						</div>
						{error && <p className="text-sm text-red-500">{error}</p>}
						<Button type="submit" className="w-full" disabled={loading}>
							{loading
								? "Loading..."
								: isSignUp
									? "Sign up"
									: "Sign in"}
						</Button>
						<Button
							type="button"
							variant="link"
							className="w-full"
							onClick={() => {
								setIsSignUp(!isSignUp);
								setError("");
							}}
						>
							{isSignUp
								? "Already have an account? Sign in"
								: "Don't have an account? Sign up"}
						</Button>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
