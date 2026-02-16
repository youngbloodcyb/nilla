"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "jazz-tools/react";
import { parseInviteLink } from "jazz-tools/react";
import { consumeInviteLink } from "jazz-tools";
import { CanvasAccount, Canvas, CanvasList } from "@/lib/schema";

export default function InvitePage() {
	const me = useAccount(CanvasAccount, {
		resolve: { root: { canvases: true } },
	});
	const router = useRouter();
	const [error, setError] = useState("");

	useEffect(() => {
		if (!me.$isLoaded) return;

		async function acceptInvite() {
			try {
				const parsed = parseInviteLink(window.location.href);
				if (!parsed) {
					setError("Invalid invite link.");
					return;
				}

				const result = await consumeInviteLink({
					inviteURL: window.location.href,
					invitedObjectSchema: Canvas,
					forValueHint: "canvas",
				});

				if (result && me.$isLoaded) {
					const canvas = await Canvas.load(result.valueID);
					if (canvas) {
						if (!me.root.canvases) {
							me.root.$jazz.set("canvases", []);
						}
						me.root.canvases?.$jazz.push(canvas);
					}
					router.push(`/canvas/${result.valueID}`);
				} else {
					setError("Invalid or expired invite link.");
				}
			} catch {
				setError("Failed to accept invite. Please try again.");
			}
		}

		acceptInvite();
	}, [me.$isLoaded, router]);

	if (error) {
		return (
			<div className="flex min-h-screen items-center justify-center">
				<p className="text-red-500">{error}</p>
			</div>
		);
	}

	return (
		<div className="flex min-h-screen items-center justify-center">
			<p className="text-zinc-500">Accepting invite...</p>
		</div>
	);
}
