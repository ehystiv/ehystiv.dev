// Easter egg of the 3D library: a cat that dozes in a hiding place. Each time it is found it moves
// to the next one; after the last it waits by the entrance, on later visits too.
// It looks like a scan of a real cat: lit from one side in red, drawn in thin lines, the rest dark.
import {
	AdditiveBlending,
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	Color,
	Group,
	LineBasicMaterial,
	LineSegments,
	MathUtils,
	Mesh,
	MeshBasicMaterial,
	Points,
	ShaderMaterial,
	TubeGeometry,
	Vector3
} from 'three';
import { blend, blob, carve, limb, mirrorX, mirrorZ, sculpt } from './sculpt';
import { BAY, BOARDS, SHELF_X } from './volumes';
import type { Palette } from './world';

interface Spot {
	x: number;
	y: number;
	z: number;
	rotation: number;
	/** On a shelf the tail hangs over the edge, on the floor it curls around the cat. */
	hanging: boolean;
}

export interface Cat {
	group: Group;
	/** Invisible box, larger than the cat, used for picking. */
	hitbox: Mesh;
	/** Current hiding place; also the number of times the cat was found, up to the last place. */
	readonly spot: number;
	/** False while it is moving to another place. */
	readonly settled: boolean;
	moveOn: () => void;
	update: (state: {
		dt: number;
		instant: boolean;
		time: number;
		reveal: number;
		awake: boolean;
		eye: { x: number; y: number; z: number };
	}) => void;
}

const STORAGE_KEY = 'library-cat';
const SIZE = 1.25;
const TAIL_RADIUS = 0.017;
/** The aisle is endless, the hiding places are not: all within these bays from the entrance. */
const HIDING_BAYS = 5;

const readSpot = (last: number) => {
	try {
		return MathUtils.clamp(Math.trunc(Number(localStorage.getItem(STORAGE_KEY))) || 0, 0, last);
	} catch {
		return 0; // storage unavailable: the search starts over on each visit
	}
};

const saveSpot = (spot: number) => {
	try {
		localStorage.setItem(STORAGE_KEY, String(spot));
	} catch {
		// see readSpot
	}
};

/* ---------- Anatomy (meters) ---------- */

/** Lying on its belly, paws forward: head end toward -X, its left side toward +Z. */
const sculptBody = () => {
	const torso = blend(
		0.07,
		blob([-0.12, 0.088, 0], [0.075, 0.072, 0.055]),
		blob([-0.165, 0.092, 0], [0.046, 0.062, 0.046]),
		blob([0, 0.08, 0], [0.13, 0.068, 0.063]),
		blob([0.115, 0.082, 0], [0.085, 0.078, 0.062]),
		limb([-0.135, 0.105, 0], [-0.178, 0.168, 0], 0.05, 0.036)
	);
	const legs = mirrorZ(
		blend(
			0.018,
			// Shoulder, forearm, paw
			blob([-0.118, 0.078, 0.045], [0.036, 0.058, 0.024], 0.35),
			limb([-0.1, 0.026, 0.052], [-0.215, 0.018, 0.04], 0.021, 0.0145),
			blob([-0.232, 0.016, 0.04], [0.026, 0.0155, 0.0175]),
			// Folded thigh, hind foot
			blob([0.105, 0.062, 0.05], [0.074, 0.056, 0.031], 0.3),
			limb([0.12, 0.014, 0.074], [0.035, 0.013, 0.08], 0.015, 0.013),
			blob([0.028, 0.014, 0.08], [0.023, 0.0135, 0.016])
		)
	);
	return sculpt(blend(0.03, torso, legs), [-0.28, -0.02, -0.12], [0.22, 0.24, 0.12], 0.007);
};

/** Facing +Z, with the origin in the middle of the skull. */
const sculptHead = () => {
	const skull = blend(
		0.028,
		blob([0, 0.004, -0.004], [0.049, 0.043, 0.05]),
		mirrorX(blob([0.027, -0.013, 0.014], [0.027, 0.025, 0.03])),
		limb([0, 0.012, 0.034], [0, -0.007, 0.054], 0.014, 0.009),
		blob([0, -0.031, 0.036], [0.014, 0.01, 0.014])
	);
	const muzzle = blend(
		0.008,
		skull,
		mirrorX(blob([0.0105, -0.0185, 0.05], [0.0145, 0.0115, 0.014]))
	);
	const sockets = carve(
		0.012,
		muzzle,
		mirrorX(blob([0.0235, 0.004, 0.056], [0.012, 0.009, 0.012]))
	);
	const ear = mirrorX(
		carve(
			0.005,
			limb([0.032, 0.03, -0.006], [0.046, 0.08, -0.01], 0.0215, 0.0025),
			blob([0.038, 0.05, 0.012], [0.0125, 0.032, 0.014], -0.25)
		)
	);
	return sculpt(blend(0.012, sockets, ear), [-0.075, -0.055, -0.065], [0.075, 0.095, 0.08], 0.0033);
};

const tailAlong = (points: [number, number, number][]) =>
	new TubeGeometry(
		new CatmullRomCurve3(points.map((point) => new Vector3(...point))),
		56,
		TAIL_RADIUS,
		12
	);

/* ---------- Look ---------- */

const HASH = /* glsl */ `
	float hash(float n) { return fract(sin(n) * 43758.5453); }
	float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
	float noise(vec2 p) {
		vec2 i = floor(p);
		vec2 f = fract(p);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
			mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
			f.y
		);
	}
`;

// While the cat comes and goes, whole rows of the scan slip sideways
const SLIP = /* glsl */ `
	uniform float presence;
	float slip(float y) {
		float row = floor(y * 90.0);
		return (hash(row + floor(time * 20.0)) - 0.5) * (1.0 - presence) * 0.7;
	}
`;

export const createCat = (palette: Palette): Cat => {
	const top = BOARDS[BOARDS.length - 1];
	const onShelf = (side: -1 | 1, bay: number): Spot => ({
		x: side * (SHELF_X + 0.13),
		y: top,
		z: -(bay + 0.5) * BAY,
		rotation: (-side * Math.PI) / 2,
		hanging: true
	});
	const spots: Spot[] = [
		onShelf(1, 1),
		onShelf(-1, HIDING_BAYS - 1),
		{ x: 1.45, y: 0, z: -HIDING_BAYS * BAY - 0.7, rotation: -0.3, hanging: false },
		// Home, by the entrance
		{ x: -0.8, y: 0, z: 0.7, rotation: 0.3, hanging: false }
	];

	const uniforms = {
		time: { value: 0 },
		light: { value: 0 },
		presence: { value: 1 },
		wake: { value: 0 },
		blink: { value: 1 },
		red: { value: new Color(palette.hot) },
		data: { value: new Color(palette.alt) },
		eye: { value: new Color(palette.accent) }
	};

	const createSkin = (part: 'body' | 'head' | 'tail') =>
		new ShaderMaterial({
			uniforms,
			defines: { [`IS_${part.toUpperCase()}`]: '' },
			vertexShader: /* glsl */ `
				uniform float time;
				varying vec3 vLocal;
				varying vec3 vNormal;
				varying vec3 vWorld;
				varying vec3 vView;
				varying float vShade;
				${HASH}
				${SLIP}
				void main() {
					vShade = 1.0;
					vec3 p = position;
					vLocal = position;
					#ifdef IS_BODY
						// Breathing: the flanks swell, the paws stay still
						float flank = smoothstep(0.03, 0.09, p.y) * smoothstep(-0.16, -0.02, p.x);
						p += normal * flank * sin(time * 1.6) * 0.0035;
					#endif
					#ifdef IS_TAIL
						float t = uv.x;
						// The root is in the shadow of the body
						vShade = 0.12 + 0.88 * smoothstep(0.08, 0.4, t);
						float tip = clamp((t - 0.94) / 0.06, 0.0, 1.0);
						float radius = (1.0 - 0.4 * t) * sqrt(max(1.0 - tip * tip, 0.0));
						p -= normal * ${TAIL_RADIUS} * (1.0 - radius);
						p.x += sin(time * 1.3 - t * 3.2) * t * t * 0.04;
						p.z += sin(time * 0.9 - t * 2.0) * t * t * 0.008;
					#endif
					vec4 world = modelMatrix * vec4(p, 1.0);
					world.xz += slip(world.y);
					vWorld = world.xyz;
					vec4 view = viewMatrix * world;
					vView = -view.xyz;
					vNormal = normalMatrix * normal;
					gl_Position = projectionMatrix * view;
				}`,
			fragmentShader: /* glsl */ `
				uniform float time;
				uniform float light;
				uniform float wake;
				uniform float blink;
				uniform vec3 red;
				uniform vec3 data;
				uniform vec3 eye;
				varying vec3 vLocal;
				varying vec3 vNormal;
				varying vec3 vWorld;
				varying vec3 vView;
				varying float vShade;
				${HASH}
				${SLIP}
				void main() {
					float row = floor(vWorld.y * 90.0);
					if (hash(row * 3.1 + floor(time * 16.0)) > presence * 1.02) discard;

					vec3 n = normalize(vNormal);
					vec3 toEye = normalize(vView);
					// Short fur: the light breaks up along the coat
					float fur = noise(vLocal.xy * vec2(160.0, 420.0) + vLocal.z * 210.0);
					n = normalize(n + (fur - 0.5) * vec3(0.35, 0.5, 0.0));

					// The light comes from one side of the picture: the other side is lost in the dark
					float key = max(dot(n, normalize(vec3(-0.74, 0.5, 0.45))), 0.0);
					float rim = pow(1.0 - max(dot(n, toEye), 0.0), 3.0);
					float lit = pow(key, 2.4) * 1.15 + rim * (0.05 + 0.3 * max(n.y, 0.0));
					#ifdef IS_HEAD
						// A little light from the front, or the muzzle would disappear
						lit += 0.24 * max(dot(n, toEye), 0.0);
					#endif
					lit *= (0.6 + 0.75 * fur) * vShade;

					// Scan lines, replaced by their average where they are thinner than a pixel
					float scan = vWorld.y * 290.0;
					float line = 0.35 + 0.65 * smoothstep(0.2, 0.5, abs(fract(scan) - 0.5) * 1.6);
					lit *= mix(line, 0.7, smoothstep(0.3, 0.7, fwidth(scan)));
					// Toward the shadow the surface breaks up into single points
					vec2 dots = vec2((vLocal.x - vLocal.z) * 330.0, scan);
					float speck = step(hash2(floor(dots)), lit * 3.2 + 0.06);
					lit *= mix(0.25 + 0.75 * speck, 0.8, smoothstep(0.5, 1.0, fwidth(dots.y)));
					// Some rows carry a weaker signal
					lit *= 0.7 + 0.3 * step(0.16, hash(floor(vWorld.y * 70.0) + floor(time * 3.0)));

					// Deep red in the half-light, the full neon color only where the light hits
					vec3 color = red * lit * mix(vec3(0.95, 0.1, 0.3), vec3(1.0, 0.75, 0.8), smoothstep(0.3, 0.95, lit));
					color += vec3(0.7, 0.2, 0.4) * pow(lit, 4.0) * 0.25;

					// Bits of data run over the figure, also where it is dark
					vec2 grid = vec2((vLocal.x + vLocal.z) * 150.0, vWorld.y * 105.0);
					vec2 cell = floor(grid);
					vec2 inside = abs(fract(grid) - 0.5);
					float on = step(0.955, hash2(cell + floor(time * 2.0 + hash(cell.y) * 9.0)));
					float bit = on * step(inside.x, 0.2) * step(inside.y, 0.3);
					bit *= 1.0 - smoothstep(0.3, 0.8, fwidth(grid.y));
					color += mix(data, vec3(0.8), hash(cell.x)) * bit * 0.42;

					#ifdef IS_HEAD
						if (vLocal.z > 0.02) {
							vec2 p = vec2(abs(vLocal.x), vLocal.y);
							// Almond-shaped eyes, slightly slanted, with a slit pupil
							vec2 q = p - vec2(0.0225, 0.0045);
							q = mat2(0.94, -0.34, 0.34, 0.94) * q;
							float open = max(wake * blink, 0.07);
							float lid = 0.0072 * open * (1.0 - pow(min(abs(q.x) / 0.0105, 1.0), 2.0));
							float edge = 0.0009;
							float iris = 1.0 - smoothstep(lid - edge, lid + edge * 0.4, abs(q.y));
							iris *= step(abs(q.x), 0.0105);
							float pupil = 1.0 - smoothstep(0.0012, 0.0022, length(q * vec2(1.0, 0.3)));
							vec3 glow = eye * (0.55 + 0.35 * q.y / 0.007) * (1.0 - pupil * step(0.3, open));
							color = mix(color, glow * (0.35 + 0.65 * wake), iris);
							// Nose and mouth
							vec2 m = vec2(p.x, vLocal.y + 0.0085);
							float nose = step(p.x, 0.0062 + m.y * 0.75) * step(abs(m.y), 0.0038);
							color = mix(color, red * 0.16, nose * step(0.05, vLocal.z));
							float mouth = abs(vLocal.y + 0.0245 - p.x * 0.35);
							color *= 1.0 - 0.8 * (1.0 - smoothstep(0.0005, 0.0014, mouth)) * step(p.x, 0.014);
						}
					#endif
					gl_FragColor = vec4(color * light, 1.0);
					#include <colorspace_fragment>
				}`
		});

	/* ---------- Model ---------- */
	const group = new Group();
	group.scale.setScalar(SIZE);
	const bodyGeometry = sculptBody();
	const body = new Mesh(bodyGeometry, createSkin('body'));
	const head = new Mesh(sculptHead(), createSkin('head'));
	head.rotation.order = 'YXZ';
	head.scale.setScalar(1.1);
	const whiskerPoints: number[] = [];
	for (const side of [-1, 1]) {
		for (let i = 0; i < 4; i++) {
			const spread = i - 1.5;
			const root = [side * 0.019, -0.016 - i * 0.003, 0.054];
			const bend = [side * 0.05, -0.017 + spread * 0.005, 0.056];
			const tip = [side * 0.082, -0.026 + spread * 0.012, 0.042];
			whiskerPoints.push(...root, ...bend, ...bend, ...tip);
		}
	}
	const whiskerGeometry = new BufferGeometry();
	whiskerGeometry.setAttribute('position', new BufferAttribute(new Float32Array(whiskerPoints), 3));
	const whiskerColor = new Color(palette.hot);
	const whiskers = new LineSegments(whiskerGeometry, new LineBasicMaterial({ color: palette.hot }));
	head.add(whiskers);
	const tailSkin = createSkin('tail');
	const hangingTail = new Mesh(
		tailAlong([
			[0.14, 0.085, 0],
			[0.195, 0.066, 0.02],
			[0.218, 0.042, 0.065],
			[0.206, 0.016, 0.112],
			[0.19, -0.05, 0.136],
			[0.18, -0.14, 0.132],
			[0.17, -0.22, 0.135],
			[0.14, -0.27, 0.142]
		]),
		tailSkin
	);
	const curledTail = new Mesh(
		tailAlong([
			[0.14, 0.085, 0],
			[0.2, 0.06, 0.01],
			[0.228, 0.026, 0.065],
			[0.19, 0.016, 0.125],
			[0.11, 0.015, 0.142],
			[0.03, 0.014, 0.138],
			[-0.03, 0.013, 0.128]
		]),
		tailSkin
	);
	// The shader moves the vertices: keep the parts from being dropped at the edge of the picture
	for (const part of [body, head, hangingTail, curledTail]) part.frustumCulled = false;
	group.add(body, head, hangingTail, curledTail);

	// Loose data around the cat, taken from its own surface
	const surface = bodyGeometry.getAttribute('position');
	const direction = bodyGeometry.getAttribute('normal');
	const dustPositions: number[] = [];
	const dustParams: number[] = [];
	for (let i = 0; i < 420; i++) {
		const n = Math.floor((i / 420) * surface.count);
		const seed = (i * 0.618034) % 1;
		const away = 0.004 + seed ** 4 * 0.16;
		dustPositions.push(
			surface.getX(n) + direction.getX(n) * away,
			Math.max(0.004, surface.getY(n) + direction.getY(n) * away),
			surface.getZ(n) + direction.getZ(n) * away
		);
		dustParams.push(seed, i % 3 === 0 ? 1 : 0);
	}
	const dustGeometry = new BufferGeometry();
	dustGeometry.setAttribute('position', new BufferAttribute(new Float32Array(dustPositions), 3));
	dustGeometry.setAttribute('params', new BufferAttribute(new Float32Array(dustParams), 2));
	const dust = new Points(
		dustGeometry,
		new ShaderMaterial({
			uniforms,
			transparent: true,
			blending: AdditiveBlending,
			depthWrite: false,
			vertexShader: /* glsl */ `
				attribute vec2 params;
				uniform float time;
				uniform float light;
				uniform vec3 red;
				uniform vec3 data;
				varying vec3 vColor;
				${HASH}
				${SLIP}
				void main() {
					vec4 world = modelMatrix * vec4(position, 1.0);
					world.xz += slip(world.y);
					world.y += fract(time * 0.08 + params.x * 7.0) * 0.05;
					vec4 view = viewMatrix * world;
					float blinkOn = step(0.35, hash(params.x * 91.0 + floor(time * 4.0 + params.x * 5.0)));
					vColor = mix(red, data, params.y) * light * presence * (0.15 + 0.5 * blinkOn);
					vColor *= 1.0 - 0.75 * smoothstep(2.0, 6.0, -view.z);
					gl_Position = projectionMatrix * view;
					gl_PointSize = clamp(3.2 / max(-view.z, 0.1), 1.0, 4.0);
				}`,
			fragmentShader: /* glsl */ `
				varying vec3 vColor;
				void main() {
					gl_FragColor = vec4(vColor, 1.0);
					#include <colorspace_fragment>
				}`
		})
	);
	dust.frustumCulled = false;
	group.add(dust);

	const hitbox = new Mesh(new BoxGeometry(0.56, 0.36, 0.34), new MeshBasicMaterial());
	hitbox.position.set(-0.02, 0.14, 0.03);
	hitbox.visible = false; // not drawn, but the raycaster still sees it
	group.add(hitbox);

	/* ---------- State ---------- */
	const last = spots.length - 1;
	let spot = readSpot(last);
	let placed = spot;
	/** 0 gone, 1 fully there */
	let presence = 1;
	let wake = 0;

	const place = () => {
		const { x, y, z, rotation, hanging } = spots[placed];
		group.position.set(x, y, z);
		group.rotation.y = rotation;
		hangingTail.visible = hanging;
		curledTail.visible = !hanging;
	};
	place();

	return {
		group,
		hitbox,
		get spot() {
			return spot;
		},
		get settled() {
			return placed === spot;
		},
		moveOn() {
			if (spot === last) return;
			spot++;
			saveSpot(spot);
		},
		update({ dt, instant, time, reveal, awake, eye }) {
			if (placed !== spot) {
				presence = instant ? 0 : Math.max(0, presence - dt * 1.8);
				if (presence === 0) {
					placed = spot;
					place();
				}
			}
			if (placed === spot) presence = instant ? 1 : Math.min(1, presence + dt * 1.8);
			wake += (Number(awake) - wake) * (instant ? 1 : 1 - Math.exp(-dt * 5));

			const { x, y, z, rotation } = spots[placed];
			// Dozing, the head hangs a little; awake, it rises and looks at the visitor
			head.position.set(-0.2 - (1 - wake) * 0.012, 0.172 + wake * 0.022, 0.012);
			const headX = x + (head.position.x * Math.cos(rotation) + 0.012 * Math.sin(rotation)) * SIZE;
			const headZ = z + (0.012 * Math.cos(rotation) - head.position.x * Math.sin(rotation)) * SIZE;
			const away = Math.hypot(eye.x - headX, eye.z - headZ);
			const toward = Math.atan2(eye.x - headX, eye.z - headZ) - rotation;
			const turn = MathUtils.euclideanModulo(toward + Math.PI, Math.PI * 2) - Math.PI;
			const lift = Math.atan2(eye.y - y - 0.24, away);
			head.rotation.y = MathUtils.lerp(-0.75, MathUtils.clamp(turn, -2.4, 0.5), wake);
			head.rotation.x = MathUtils.lerp(0.32, MathUtils.clamp(-lift, -0.7, 0.5), wake);
			head.rotation.z = (1 - wake) * 0.06;

			uniforms.time.value = time;
			uniforms.presence.value = presence;
			uniforms.wake.value = wake;
			// Awake it blinks now and then
			uniforms.blink.value = time % 4.3 > 4.15 ? 0 : 1;
			const distance = Math.hypot(eye.x - x, eye.z - z);
			const light = Math.exp(-distance * distance * 0.0042) * reveal * (0.85 + wake * 0.15);
			uniforms.light.value = light;
			// Lines stay one pixel wide at any distance: from afar they would hide the head
			const near = (1 - MathUtils.smoothstep(distance, 1.5, 4)) * presence;
			whiskers.visible = near > 0;
			whiskers.material.color.copy(whiskerColor).multiplyScalar(light * near * 0.6);
		}
	};
};
