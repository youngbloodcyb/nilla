"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import type { Loaded } from "jazz-tools";
import type { Canvas } from "@/lib/schema";

type LoadedCanvas = Loaded<typeof Canvas>;

const GRID_SPACING = 40;
const DOT_RADIUS = 1.5;
const DOT_COLOR = "#d1d5db";
const MIN_SCALE = 0.1;
const MAX_SCALE = 10;

export function InfiniteCanvas({ canvas }: { canvas: LoadedCanvas }) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	const [isPanning, setIsPanning] = useState(false);
	const lastMouseRef = useRef({ x: 0, y: 0 });
	const rafRef = useRef<number>(0);

	// Local state for smooth interaction
	const [localOffset, setLocalOffset] = useState({
		x: canvas.offsetX,
		y: canvas.offsetY,
	});
	const [localScale, setLocalScale] = useState(canvas.scale);

	// Sync from Jazz → local when remote changes come in and we're not panning
	useEffect(() => {
		if (!isPanning) {
			setLocalOffset({ x: canvas.offsetX, y: canvas.offsetY });
			setLocalScale(canvas.scale);
		}
	}, [canvas.offsetX, canvas.offsetY, canvas.scale, isPanning]);

	// Resize handler
	useEffect(() => {
		function handleResize() {
			setSize({ width: window.innerWidth, height: window.innerHeight });
		}
		handleResize();
		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	// Draw grid
	useEffect(() => {
		const el = canvasRef.current;
		if (!el) return;
		const ctx = el.getContext("2d");
		if (!ctx) return;

		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, el.width, el.height);

		const spacing = GRID_SPACING * localScale;
		const startX =
			((localOffset.x % (GRID_SPACING * localScale)) +
				GRID_SPACING * localScale) %
			(GRID_SPACING * localScale);
		const startY =
			((localOffset.y % (GRID_SPACING * localScale)) +
				GRID_SPACING * localScale) %
			(GRID_SPACING * localScale);

		ctx.fillStyle = DOT_COLOR;
		for (let x = startX; x < el.width; x += spacing) {
			for (let y = startY; y < el.height; y += spacing) {
				ctx.beginPath();
				ctx.arc(x, y, DOT_RADIUS, 0, Math.PI * 2);
				ctx.fill();
			}
		}
	}, [localOffset, localScale, size]);

	// Debounced sync to Jazz via requestAnimationFrame
	const scheduleSyncToJazz = useCallback(
		(offset: { x: number; y: number }, scale: number) => {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = requestAnimationFrame(() => {
				canvas.$jazz.set("offsetX", offset.x);
				canvas.$jazz.set("offsetY", offset.y);
				canvas.$jazz.set("scale", scale);
			});
		},
		[canvas],
	);

	const handleWheel = useCallback(
		(e: React.WheelEvent) => {
			e.preventDefault();
			const el = canvasRef.current;
			if (!el) return;

			const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
			const mouseX = e.clientX - el.offsetLeft;
			const mouseY = e.clientY - el.offsetTop;

			const newScale = Math.min(
				Math.max(localScale * zoomFactor, MIN_SCALE),
				MAX_SCALE,
			);
			const newOffset = {
				x: mouseX - (mouseX - localOffset.x) * zoomFactor,
				y: mouseY - (mouseY - localOffset.y) * zoomFactor,
			};

			setLocalScale(newScale);
			setLocalOffset(newOffset);
			scheduleSyncToJazz(newOffset, newScale);
		},
		[localScale, localOffset, scheduleSyncToJazz],
	);

	const handleMouseDown = useCallback((e: React.MouseEvent) => {
		setIsPanning(true);
		lastMouseRef.current = { x: e.clientX, y: e.clientY };
	}, []);

	const handleMouseMove = useCallback(
		(e: React.MouseEvent) => {
			if (!isPanning) return;
			const dx = e.clientX - lastMouseRef.current.x;
			const dy = e.clientY - lastMouseRef.current.y;
			lastMouseRef.current = { x: e.clientX, y: e.clientY };

			const newOffset = {
				x: localOffset.x + dx,
				y: localOffset.y + dy,
			};
			setLocalOffset(newOffset);
			scheduleSyncToJazz(newOffset, localScale);
		},
		[isPanning, localOffset, localScale, scheduleSyncToJazz],
	);

	const handleMouseUp = useCallback(() => {
		setIsPanning(false);
	}, []);

	return (
		<canvas
			ref={canvasRef}
			width={size.width}
			height={size.height}
			onWheel={handleWheel}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
			onMouseLeave={handleMouseUp}
			className="fixed inset-0 bg-white dark:bg-zinc-950"
			style={{ cursor: isPanning ? "grabbing" : "grab" }}
		/>
	);
}
