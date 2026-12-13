// Hero background: a light "flight through cyberspace" rendered on a 2D canvas with a
// hand-rolled perspective projection (no WebGL, no dependencies).
// Three scenes to compare: 'tunnel' (data tunnel), 'grid' (data city), 'nodes' (network).
// Pauses off-screen and in background tabs; under reduced motion / FX paused it draws
// a single still frame.

import { motionDisabled } from './glitch-text';

export type CyberspaceVariant = 'tunnel' | 'grid' | 'nodes';

interface Palette {
	accent: string;
	alt: string;
	hot: string;
	bg: string;
}

interface Scene {
	resize(w: number, h: number): void;
	draw(ctx: CanvasRenderingContext2D, t: number, dt: number): void;
}

// Deterministic PRNG: the still frame looks the same on every load
const rng = (seed: number) => () => {
	seed = (seed * 1664525 + 1013904223) >>> 0;
	return seed / 4294967296;
};

const rgba = (hex: string, a: number) => {
	const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
	return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a.toFixed(3)})`;
};

// Fades with depth: 1 near the camera, 0 at `far`
const fog = (z: number, far: number) => Math.max(0, Math.min(1, 1 - z / far)) ** 1.4;

/* ------------------------------------------------------------------ */
/* A — Data tunnel: octagonal wireframe rings rushing at the camera,   */
/* with packets racing along the walls.                                */
/* ------------------------------------------------------------------ */
const tunnelScene = (p: Palette, small: boolean): Scene => {
	const SIDES = 8;
	const SPACING = 1;
	const COUNT = small ? 18 : 26;
	const FAR = COUNT * SPACING;
	const R = 1.6;
	const SPEED = 2.2;
	const rand = rng(7);
	const packets = Array.from({ length: small ? 14 : 28 }, () => ({
		side: Math.floor(rand() * SIDES),
		z: rand() * FAR,
		speed: 3 + rand() * 6,
		color: rand() < 0.5 ? p.hot : p.accent
	}));
	let w = 0;
	let h = 0;
	let cx = 0;
	let cy = 0;
	let f = 0;
	let offset = 0;

	const vertex = (i: number, z: number, t: number) => {
		const twist = z * 0.06 + t * 0.05;
		const a = (i / SIDES) * Math.PI * 2 + Math.PI / SIDES + twist;
		// The tunnel bends gently, so the eye feels the curve
		const bendX = Math.sin(t * 0.3 + z * 0.08) * z * 0.05;
		const bendY = Math.cos(t * 0.25 + z * 0.07) * z * 0.03;
		const x = Math.cos(a) * R + bendX;
		const y = Math.sin(a) * R + bendY;
		return [cx + (x * f) / z, cy + (y * f) / z] as const;
	};

	return {
		resize(nw, nh) {
			w = nw;
			h = nh;
			cx = w * (small ? 0.5 : 0.68);
			cy = h * 0.5;
			f = Math.min(w, h) * 0.55;
		},
		draw(ctx, t, dt) {
			offset = (offset + dt * SPEED) % SPACING;
			ctx.clearRect(0, 0, w, h);
			ctx.globalCompositeOperation = 'lighter';
			ctx.lineWidth = 1;

			// Rings, far to near
			for (let k = COUNT; k >= 0; k--) {
				const z = k * SPACING - offset + 0.35;
				if (z <= 0.3) continue;
				const a = fog(z, FAR);
				const highlight = k % 6 === 0;
				ctx.strokeStyle = rgba(highlight ? p.hot : p.alt, a * (highlight ? 0.7 : 0.45));
				ctx.beginPath();
				for (let i = 0; i <= SIDES; i++) {
					const [x, y] = vertex(i % SIDES, z, t);
					if (i === 0) ctx.moveTo(x, y);
					else ctx.lineTo(x, y);
				}
				ctx.stroke();

				// Wall seams to the next ring
				const z2 = z + SPACING;
				if (k < COUNT) {
					ctx.strokeStyle = rgba(p.alt, a * 0.22);
					ctx.beginPath();
					for (let i = 0; i < SIDES; i++) {
						const [x1, y1] = vertex(i, z, t);
						const [x2, y2] = vertex(i, z2, t);
						ctx.moveTo(x1, y1);
						ctx.lineTo(x2, y2);
					}
					ctx.stroke();
				}
			}

			// Packets: short bright streaks running along the seams, toward the camera
			for (const pk of packets) {
				pk.z -= dt * (SPEED + pk.speed);
				if (pk.z < 0.4) {
					pk.z = FAR;
					pk.side = Math.floor(Math.random() * SIDES);
				}
				const a = fog(pk.z, FAR);
				const [x1, y1] = vertex(pk.side, pk.z, t);
				const [x2, y2] = vertex(pk.side, pk.z + 0.8, t);
				ctx.strokeStyle = rgba(pk.color, a * 0.25);
				ctx.lineWidth = 4;
				ctx.beginPath();
				ctx.moveTo(x1, y1);
				ctx.lineTo(x2, y2);
				ctx.stroke();
				ctx.strokeStyle = rgba(pk.color, a);
				ctx.lineWidth = 1.5;
				ctx.stroke();
			}
			ctx.lineWidth = 1;

			// Vanishing point glow
			const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, f * 0.35);
			g.addColorStop(0, rgba(p.alt, 0.18));
			g.addColorStop(1, rgba(p.alt, 0));
			ctx.fillStyle = g;
			ctx.fillRect(cx - f, cy - f, f * 2, f * 2);
			ctx.globalCompositeOperation = 'source-over';
		}
	};
};

/* ------------------------------------------------------------------ */
/* B — Data city: endless neon floor grid with wireframe data blocks   */
/* rising from it, flying low over it.                                 */
/* ------------------------------------------------------------------ */
const gridScene = (p: Palette, small: boolean): Scene => {
	const CELL = 1;
	const FAR = 34;
	const HALF = 16; // grid half-width in cells
	const CAM_Y = 1.1; // camera height above the floor
	const SPEED = 3;
	const rand = rng(21);
	const makeBlock = (z: number) => {
		const side = rand() < 0.5 ? -1 : 1;
		return {
			x: side * (1.5 + Math.floor(rand() * 9)),
			z,
			w: 0.5 + rand() * 0.6,
			d: 0.5 + rand() * 0.6,
			hgt: 0.3 + rand() ** 2 * 2.2,
			color: rand() < 0.25 ? p.hot : rand() < 0.5 ? p.accent : p.alt
		};
	};
	const blocks = Array.from({ length: small ? 16 : 30 }, (_, i) =>
		makeBlock(2 + (i / (small ? 16 : 30)) * FAR)
	);
	let w = 0;
	let h = 0;
	let cx = 0;
	let horizon = 0;
	let f = 0;
	let travelled = 0;

	const proj = (x: number, y: number, z: number) =>
		[cx + (x * f) / z, horizon + ((CAM_Y - y) * f) / z] as const;

	return {
		resize(nw, nh) {
			w = nw;
			h = nh;
			cx = w * (small ? 0.5 : 0.62);
			horizon = h * 0.52;
			f = Math.min(w, h) * 0.9;
		},
		draw(ctx, t, dt) {
			travelled += dt * SPEED;
			const sway = Math.sin(t * 0.25) * 0.6;
			ctx.clearRect(0, 0, w, h);

			// Horizon haze
			const sky = ctx.createLinearGradient(0, horizon - h * 0.3, 0, horizon + 4);
			sky.addColorStop(0, rgba(p.hot, 0));
			sky.addColorStop(1, rgba(p.hot, 0.16));
			ctx.fillStyle = sky;
			ctx.fillRect(0, horizon - h * 0.3, w, h * 0.3 + 4);

			ctx.globalCompositeOperation = 'lighter';
			ctx.lineWidth = 1;

			// Longitudinal lines
			for (let i = -HALF; i <= HALF; i++) {
				const x = i * CELL - sway;
				const [x1, y1] = proj(x, 0, 0.6);
				const [x2, y2] = proj(x, 0, FAR);
				const grad = ctx.createLinearGradient(x1, y1, x2, y2);
				grad.addColorStop(0, rgba(p.alt, 0.6));
				grad.addColorStop(1, rgba(p.alt, 0));
				ctx.strokeStyle = grad;
				ctx.beginPath();
				ctx.moveTo(x1, y1);
				ctx.lineTo(x2, y2);
				ctx.stroke();
			}

			// Transverse lines scrolling toward the camera
			const shift = travelled % CELL;
			for (let z = CELL - shift; z < FAR; z += CELL) {
				if (z < 0.6) continue;
				const [x1, y] = proj(-HALF - sway, 0, z);
				const [x2] = proj(HALF - sway, 0, z);
				ctx.strokeStyle = rgba(p.alt, 0.55 * fog(z, FAR));
				ctx.beginPath();
				ctx.moveTo(x1, y);
				ctx.lineTo(x2, y);
				ctx.stroke();
			}

			// Data blocks, far to near
			for (const b of blocks) {
				b.z -= dt * SPEED;
				if (b.z < 0.8) Object.assign(b, makeBlock(FAR + rand() * 4));
			}
			blocks.sort((a, b) => b.z - a.z);
			for (const b of blocks) {
				// Fade out just before passing the camera, so big blocks don't flash over the text
				const a = fog(b.z, FAR) * Math.min(1, Math.max(0, (b.z - 0.8) / 2));
				const x0 = b.x - sway;
				const corners = [
					[x0, b.z],
					[x0 + b.w, b.z],
					[x0 + b.w, b.z + b.d],
					[x0, b.z + b.d]
				] as const;
				const base = corners.map(([x, z]) => proj(x, 0, z));
				const top = corners.map(([x, z]) => proj(x, b.hgt, z));

				// Dark fill hides the grid behind the block
				ctx.globalCompositeOperation = 'source-over';
				ctx.fillStyle = rgba(p.bg, 0.85 * Math.min(1, a * 3));
				ctx.beginPath();
				ctx.moveTo(base[0][0], base[0][1]);
				ctx.lineTo(base[1][0], base[1][1]);
				ctx.lineTo(top[1][0], top[1][1]);
				ctx.lineTo(top[0][0], top[0][1]);
				ctx.closePath();
				ctx.fill();

				ctx.globalCompositeOperation = 'lighter';
				ctx.strokeStyle = rgba(b.color, a * 0.8);
				ctx.beginPath();
				for (let i = 0; i < 4; i++) {
					const j = (i + 1) % 4;
					ctx.moveTo(top[i][0], top[i][1]);
					ctx.lineTo(top[j][0], top[j][1]);
					ctx.moveTo(base[i][0], base[i][1]);
					ctx.lineTo(top[i][0], top[i][1]);
				}
				ctx.stroke();

				// Scan line sliding up the block face
				const s = (t * 0.6 + b.x * 0.37) % 1;
				const yScan = b.hgt * s;
				const [sx1, sy1] = proj(x0, yScan, b.z);
				const [sx2, sy2] = proj(x0 + b.w, yScan, b.z);
				ctx.strokeStyle = rgba(b.color, a * 0.9);
				ctx.beginPath();
				ctx.moveTo(sx1, sy1);
				ctx.lineTo(sx2, sy2);
				ctx.stroke();
			}
			ctx.globalCompositeOperation = 'source-over';
		}
	};
};

/* ------------------------------------------------------------------ */
/* C — Network: a 3D cloud of nodes linked when close, with data       */
/* packets travelling along the links, drifting past the camera.       */
/* ------------------------------------------------------------------ */
const nodesScene = (p: Palette, small: boolean): Scene => {
	const N = small ? 70 : 130;
	const FAR = 12;
	const SPREAD = 3.6;
	const LINK = small ? 1.9 : 1.6;
	const SPEED = 0.9;
	const rand = rng(42);
	const nodes = Array.from({ length: N }, () => ({
		x: (rand() - 0.5) * SPREAD * 2,
		y: (rand() - 0.5) * SPREAD * 1.2,
		z: 0.5 + rand() * FAR,
		hub: rand() < 0.08
	}));
	let w = 0;
	let h = 0;
	let cx = 0;
	let cy = 0;
	let f = 0;
	const screen = new Float32Array(N * 3);

	return {
		resize(nw, nh) {
			w = nw;
			h = nh;
			cx = w * (small ? 0.5 : 0.66);
			cy = h * 0.5;
			f = Math.min(w, h) * 0.8;
		},
		draw(ctx, t, dt) {
			ctx.clearRect(0, 0, w, h);
			ctx.globalCompositeOperation = 'lighter';
			const yaw = Math.sin(t * 0.15) * 0.25;
			const cos = Math.cos(yaw);
			const sin = Math.sin(yaw);

			for (let i = 0; i < N; i++) {
				const n = nodes[i];
				n.z -= dt * SPEED;
				if (n.z < 0.4) {
					n.z += FAR;
					n.x = (Math.random() - 0.5) * SPREAD * 2;
					n.y = (Math.random() - 0.5) * SPREAD * 1.2;
				}
				// Rotate around the vertical axis for a slow orbit feel
				const x = n.x * cos - (n.z - FAR / 2) * sin;
				const z = n.x * sin + (n.z - FAR / 2) * cos + FAR / 2;
				screen[i * 3] = z > 0.2 ? cx + (x * f) / z : -1e4;
				screen[i * 3 + 1] = z > 0.2 ? cy + (n.y * f) / z : -1e4;
				screen[i * 3 + 2] = z;
			}

			// Links between nearby nodes (in 3D), with a packet running on some of them
			ctx.lineWidth = 1;
			for (let i = 0; i < N; i++) {
				const a = nodes[i];
				for (let j = i + 1; j < N; j++) {
					const b = nodes[j];
					const dx = a.x - b.x;
					const dy = a.y - b.y;
					const dz = a.z - b.z;
					const d2 = dx * dx + dy * dy + dz * dz;
					if (d2 > LINK * LINK) continue;
					const za = screen[i * 3 + 2];
					const zb = screen[j * 3 + 2];
					if (za < 0.2 || zb < 0.2) continue;
					const alpha = (1 - Math.sqrt(d2) / LINK) * fog((za + zb) / 2, FAR);
					const x1 = screen[i * 3];
					const y1 = screen[i * 3 + 1];
					const x2 = screen[j * 3];
					const y2 = screen[j * 3 + 1];
					ctx.strokeStyle = rgba(p.alt, Math.min(1, alpha * 0.9));
					ctx.beginPath();
					ctx.moveTo(x1, y1);
					ctx.lineTo(x2, y2);
					ctx.stroke();

					if ((i * 31 + j * 17) % 7 === 0) {
						const s = (t * 0.5 + ((i * 13 + j) % 10) / 10) % 1;
						const px = x1 + (x2 - x1) * s;
						const py = y1 + (y2 - y1) * s;
						ctx.fillStyle = rgba((i + j) % 2 ? p.hot : p.accent, alpha * 1.4);
						ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
					}
				}
			}

			// Nodes: small squares, hubs are bigger magenta diamonds
			for (let i = 0; i < N; i++) {
				const z = screen[i * 3 + 2];
				if (z < 0.2) continue;
				const x = screen[i * 3];
				const y = screen[i * 3 + 1];
				const a = fog(z, FAR);
				const size = Math.max(2, (nodes[i].hub ? 12 : 6) / z);
				ctx.fillStyle = rgba(nodes[i].hub ? p.hot : p.alt, a);
				if (nodes[i].hub) {
					ctx.save();
					ctx.translate(x, y);
					ctx.rotate(Math.PI / 4 + t * 0.5);
					ctx.strokeStyle = rgba(p.hot, a);
					ctx.strokeRect(-size, -size, size * 2, size * 2);
					ctx.restore();
				}
				ctx.fillRect(x - size / 2, y - size / 2, size, size);
			}
			ctx.globalCompositeOperation = 'source-over';
		}
	};
};

const SCENES = { tunnel: tunnelScene, grid: gridScene, nodes: nodesScene };

export const isVariant = (v: string | null | undefined): v is CyberspaceVariant =>
	v === 'tunnel' || v === 'grid' || v === 'nodes';

export function mountCyberspace(canvas: HTMLCanvasElement, variant: CyberspaceVariant) {
	const ctx = canvas.getContext('2d');
	if (!ctx) return;

	const css = getComputedStyle(document.documentElement);
	const palette: Palette = {
		accent: css.getPropertyValue('--color-accent').trim() || '#fcee0a',
		alt: css.getPropertyValue('--color-accent-alt').trim() || '#00f0ff',
		hot: css.getPropertyValue('--color-accent-hot').trim() || '#ff2a6d',
		bg: css.getPropertyValue('--color-bg').trim() || '#05040b'
	};
	const small = window.matchMedia('(max-width: 767px)').matches;
	const scene = SCENES[variant](palette, small);

	let visible = true;
	let raf = 0;
	let last = 0;
	let t = 0;

	const resize = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.25 : 1.5);
		const { width, height } = canvas.getBoundingClientRect();
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		scene.resize(width, height);
		if (!raf) scene.draw(ctx, t, 0); // keep a frame visible while paused
	};

	const frame = (now: number) => {
		raf = 0;
		// Clamp dt so a long pause doesn't make everything jump
		const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
		last = now;
		t += dt;
		scene.draw(ctx, t, dt);
		if (shouldRun()) raf = requestAnimationFrame(frame);
	};

	const shouldRun = () => visible && !document.hidden && !motionDisabled();

	const update = () => {
		if (shouldRun()) {
			if (!raf) {
				last = 0;
				raf = requestAnimationFrame(frame);
			}
		} else if (raf) {
			cancelAnimationFrame(raf);
			raf = 0;
		}
	};

	// Advance a little so the still frame (reduced motion) is already "inside" the scene
	resize();
	t = 4;
	for (let i = 0; i < 60; i++) scene.draw(ctx, (t += 1 / 60), 1 / 60);

	new ResizeObserver(resize).observe(canvas);
	new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		update();
	}).observe(canvas);
	document.addEventListener('visibilitychange', update);
	window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', update);
	// The FX pause button toggles html[data-motion]
	new MutationObserver(update).observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-motion']
	});
	canvas.dataset.ready = 'true';
	update();
}
