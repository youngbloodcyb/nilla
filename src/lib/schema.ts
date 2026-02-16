import { co, z, Group } from "jazz-tools";

export const Canvas = co.map({
	name: z.string(),
	offsetX: z.number(),
	offsetY: z.number(),
	scale: z.number(),
});

export const CanvasList = co.list(Canvas);

export const CanvasAccountRoot = co.map({
	canvases: co.optional(CanvasList),
});

export const CanvasAccount = co
	.account({
		root: CanvasAccountRoot,
		profile: co.profile(),
	})
	.withMigration((account) => {
		if (!account.$jazz.has("root")) {
			account.$jazz.set("root", {
				canvases: [],
			});
		}
	});
