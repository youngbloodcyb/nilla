"use client";

import { useAccount } from "jazz-tools/react";
import { Group } from "jazz-tools";
import { CanvasAccount, Canvas, CanvasList } from "@/lib/schema";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { betterAuthClient } from "@/lib/auth-client";

export default function Dashboard() {
	const me = useAccount(CanvasAccount, {
		resolve: { root: { canvases: { $each: true } } },
	});
	const router = useRouter();
	const creatingRef = useRef(false);

	if (!me.$isLoaded) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<p className="text-zinc-500">Loading...</p>
			</div>
		);
	}

	function ensureCanvases() {
		if (!me.$isLoaded) return null;
		if (!me.root.canvases) {
			me.root.$jazz.set("canvases", []);
		}
		return me.root.canvases;
	}

	function createCanvas() {
		if (creatingRef.current) return;
		creatingRef.current = true;

		const canvases = ensureCanvases();
		if (!canvases) {
			creatingRef.current = false;
			return;
		}

		const group = Group.create();
		const canvas = Canvas.create(
			{
				name: "Untitled Canvas",
				offsetX: 0,
				offsetY: 0,
				scale: 1,
			},
			group,
		);

		canvases.$jazz.push(canvas);
		router.push(`/canvas/${canvas.$jazz.id}`);
	}

	// Deduplicate canvases by ID
	const allCanvases = me.root.canvases;
	const canvases = allCanvases
		? Array.from(
				new Map(
					allCanvases
						.filter((c): c is NonNullable<typeof c> => c != null)
						.map((c) => [c.$jazz?.id, c]),
				).values(),
			)
		: null;

	return (
		<div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
			<header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
				<div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
					<h1 className="text-lg font-semibold">Canvases</h1>
					<div className="flex items-center gap-3">
						<Button onClick={createCanvas} size="sm">
							<Plus className="mr-1 h-4 w-4" />
							New Canvas
						</Button>
						<Button
							variant="ghost"
							size="sm"
							onClick={() => betterAuthClient.signOut()}
						>
							Sign out
						</Button>
					</div>
				</div>
			</header>
			<main className="mx-auto max-w-5xl px-6 py-8">
				{!canvases || canvases.length === 0 ? (
					<div className="flex flex-col items-center justify-center py-24 text-center">
						<p className="text-zinc-500">No canvases yet</p>
						<Button onClick={createCanvas} variant="outline" className="mt-4">
							<Plus className="mr-1 h-4 w-4" />
							Create your first canvas
						</Button>
					</div>
				) : (
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
						{canvases.map((canvas) => {
							if (!canvas?.$isLoaded) return null;
							return (
								<button
									key={canvas.$jazz.id}
									type="button"
									onClick={() => router.push(`/canvas/${canvas.$jazz.id}`)}
									className="rounded-lg border border-zinc-200 bg-white p-4 text-left transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
								>
									<h2 className="font-medium">{canvas.name}</h2>
								</button>
							);
						})}
					</div>
				)}
			</main>
		</div>
	);
}
