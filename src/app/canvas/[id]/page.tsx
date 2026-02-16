"use client";

import { use, useState } from "react";
import { useCoState } from "jazz-tools/react";
import { createInviteLink } from "jazz-tools/react";
import { Canvas } from "@/lib/schema";
import { InfiniteCanvas } from "@/components/infinite-canvas";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Link as LinkIcon, Check } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CanvasPage({
	params,
}: { params: Promise<{ id: string }> }) {
	const { id } = use(params);
	const canvas = useCoState(Canvas, id);
	const router = useRouter();
	const [copied, setCopied] = useState(false);

	if (!canvas?.$isLoaded) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<p className="text-zinc-500">Loading canvas...</p>
			</div>
		);
	}

	function handleInvite() {
		if (!canvas?.$isLoaded) return;
		const link = createInviteLink(canvas, "writer", {
			baseURL: `${window.location.origin}/invite`,
			valueHint: "canvas",
		});
		navigator.clipboard.writeText(link);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	}

	return (
		<div className="relative h-screen w-screen overflow-hidden">
			<InfiniteCanvas canvas={canvas} />
			<div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-3">
				<div className="pointer-events-auto flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => router.push("/")}
						className="bg-white/80 backdrop-blur dark:bg-zinc-900/80"
					>
						<ArrowLeft className="mr-1 h-4 w-4" />
						Back
					</Button>
					<span className="rounded-md bg-white/80 px-3 py-1.5 text-sm font-medium backdrop-blur dark:bg-zinc-900/80">
						{canvas.name}
					</span>
				</div>
				<Button
					variant="outline"
					size="sm"
					onClick={handleInvite}
					className="pointer-events-auto bg-white/80 backdrop-blur dark:bg-zinc-900/80"
				>
					{copied ? (
						<>
							<Check className="mr-1 h-4 w-4" />
							Copied!
						</>
					) : (
						<>
							<LinkIcon className="mr-1 h-4 w-4" />
							Invite
						</>
					)}
				</Button>
			</div>
		</div>
	);
}
