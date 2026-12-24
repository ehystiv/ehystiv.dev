// The 3D world of the library: an endless aisle of shelves in a dark data space. Everything is generated,
// no models or images to download. The scene covers only the surroundings of the visitor and moves along:
// shelves are a few identical segments that leapfrog each other, and take shape as they come within reach.
// `time` drives every animation, `reveal` (0 to 1) the materialization.
import {
	AdditiveBlending,
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	Color,
	DoubleSide,
	ExtrudeGeometry,
	Group,
	InstancedBufferAttribute,
	InstancedMesh,
	LineSegments,
	MathUtils,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	PlaneGeometry,
	Points,
	Scene,
	ShaderMaterial,
	Shape,
	Vector2,
	type IUniform
} from 'three';
import { signTexture } from './textures';
import {
	BAY,
	BOARDS,
	COLUMNS,
	COVER_H,
	ISLAND,
	lapsAround,
	REACH,
	SHELF_DEPTH,
	SHELF_X,
	type Floorplan,
	type VolumeType
} from './volumes';

export interface Palette {
	accent: string;
	alt: string;
	hot: string;
	bg: string;
}

export const colorOf = (type: VolumeType, palette: Palette) =>
	({ article: palette.accent, link: palette.alt, inspiration: palette.hot })[type];

export interface World {
	scene: Scene;
	uniforms: { time: IUniform<number>; reveal: IUniform<number>; pixelRatio: IUniform<number> };
	/** Moves the scene along with the visitor. */
	update: (eyeZ: number) => void;
}

const SHELF_TOP = BOARDS[BOARDS.length - 1];
const SEGMENT_BAYS = 5;
const SEGMENT = SEGMENT_BAYS * BAY;
/** Distance of the glowing core: it moves away as the visitor walks, so nobody ever gets there. */
const CORE_DISTANCE = 27;

// Deterministic PRNG: the library looks the same on every visit
const createRandom = (seed: number) => () =>
	(seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

const FOG = /* glsl */ `
	float fog(float depth) { return exp(-depth * depth * 0.0042); }
	float hash(float n) { return fract(sin(n) * 43758.5453); }
`;

// From 1 (complete) to 0 (not there yet) along the aisle; `delay` makes some parts lag behind (0 to 1)
const BUILT = /* glsl */ `
	float built(float z, float delay) {
		float start = ${(REACH - 4).toFixed(1)} - delay * 7.0;
		return 1.0 - smoothstep(start - 3.0, start + 3.0, abs(z - cameraPosition.z));
	}
`;

export const createWorld = (plan: Floorplan, palette: Palette, small: boolean): World => {
	const scene = new Scene();
	scene.background = new Color(palette.bg);
	const random = createRandom(77);
	const uniforms = { time: { value: 0 }, reveal: { value: 0 }, pixelRatio: { value: 1 } };
	const accent = new Color(palette.accent);
	const alt = new Color(palette.alt);
	const hot = new Color(palette.hot);

	/* ---------- Floor: neon grid, brighter in the aisle ---------- */
	const floor = new Mesh(
		new PlaneGeometry(80, 120),
		new ShaderMaterial({
			uniforms: { ...uniforms, line: { value: alt }, glow: { value: hot } },
			vertexShader: /* glsl */ `
				varying vec3 vWorld;
				varying float vDepth;
				void main() {
					vec4 world = modelMatrix * vec4(position, 1.0);
					vWorld = world.xyz;
					vec4 view = viewMatrix * world;
					vDepth = -view.z;
					gl_Position = projectionMatrix * view;
				}`,
			fragmentShader: /* glsl */ `
				uniform float time;
				uniform float reveal;
				uniform vec3 line;
				uniform vec3 glow;
				varying vec3 vWorld;
				varying float vDepth;
				${FOG}
				float grid(vec2 p, float size) {
					vec2 q = p / size;
					vec2 w = fwidth(q);
					vec2 d = abs(fract(q - 0.5) - 0.5) / max(w, vec2(0.0001));
					// Fade the lines out when they get thinner than a pixel
					return (1.0 - min(min(d.x, d.y), 1.0)) * (1.0 - smoothstep(0.3, 0.9, max(w.x, w.y)));
				}
				void main() {
					float aisle = 1.0 - smoothstep(1.7, 2.9, abs(vWorld.x));
					float lines = grid(vWorld.xz, 0.85) * (0.16 + 0.24 * aisle);
					// A pulse of light runs along the aisle
					float pulse = fract((vWorld.z + time * 3.0) / 26.0);
					lines *= 1.0 + 2.5 * smoothstep(0.94, 1.0, pulse) * aisle;
					float edge = exp(-abs(abs(vWorld.x) - ${SHELF_X.toFixed(2)}) * 5.0);
					// The island glows too, from the entrance on
					edge += exp(-abs(abs(vWorld.x) - ${ISLAND.halfWidth.toFixed(2)}) * 7.0) * step(vWorld.z, 0.0);
					vec3 color = line * lines + glow * edge * 0.22;
					gl_FragColor = vec4(color * fog(vDepth) * reveal, 1.0);
					#include <colorspace_fragment>
				}`
		})
	);
	floor.rotation.x = -Math.PI / 2;
	scene.add(floor);

	/* ---------- Shelves: dark back panels, neon edges ---------- */
	const linePositions: number[] = [];
	const lineColors: number[] = [];
	const addLine = (from: number[], to: number[], color: Color, intensity: number) => {
		linePositions.push(...from, ...to);
		for (let i = 0; i < 2; i++) {
			lineColors.push(color.r * intensity, color.g * intensity, color.b * intensity);
		}
	};

	// One meter long, stretched along the part of the aisle that exists
	const dark = new MeshBasicMaterial({ color: '#07050f' });
	const boardGeometry = new BoxGeometry(SHELF_DEPTH, 0.04, 1);
	const backing = new Group();
	scene.add(backing);
	for (const side of [-1, 1]) {
		const front = side * SHELF_X;
		const back = side * (SHELF_X + SHELF_DEPTH);
		const panel = new Mesh(new BoxGeometry(0.04, SHELF_TOP, 1), dark);
		panel.position.set(back, SHELF_TOP / 2, 0);
		backing.add(panel);

		for (const y of BOARDS) {
			const board = new Mesh(boardGeometry, dark);
			board.position.set(side * (SHELF_X + SHELF_DEPTH / 2), y - 0.02, 0);
			backing.add(board);
			addLine([front, y, 0], [front, y, -SEGMENT], hot, y === SHELF_TOP ? 1 : 0.55);
		}
		for (let bay = 0; bay < SEGMENT_BAYS; bay++) {
			const z = -bay * BAY;
			addLine([front, 0, z], [front, SHELF_TOP, z], hot, 0.8);
			addLine([front, SHELF_TOP, z], [back, SHELF_TOP, z], hot, 0.5);
			// Arch over the aisle, only from the left side to avoid drawing it twice
			if (side < 0) {
				const rise = SHELF_TOP + 1.5;
				addLine([-SHELF_X, SHELF_TOP, z], [-1.1, rise, z], hot, 0.45);
				addLine([-1.1, rise, z], [1.1, rise, z], hot, 0.45);
				addLine([1.1, rise, z], [SHELF_X, SHELF_TOP, z], hot, 0.45);
			}
		}
	}

	// Island in the middle: a low base with a reading stand for each pair of covers
	const { halfWidth, base, top, tilt } = ISLAND;
	const core = new Mesh(new BoxGeometry((halfWidth - 0.3) * 2, top, 1), dark);
	core.position.y = top / 2;
	const plinth = new Mesh(new BoxGeometry(halfWidth * 2, base, 1), dark);
	plinth.position.y = base / 2;
	backing.add(core, plinth);

	// Side view of the stands, along the aisle
	const profile = [new Vector2(0, top - 0.04), new Vector2(0, top)];
	const reach = (COVER_H / 2) * Math.sin(tilt);
	const ridge = top + COVER_H * Math.cos(tilt);
	for (let stand = 0; stand < SEGMENT_BAYS * COLUMNS; stand++) {
		const middle = ((stand + 0.5) * BAY) / COLUMNS;
		profile.push(
			new Vector2(middle - reach, top),
			new Vector2(middle + reach, ridge),
			new Vector2(middle + reach, top)
		);
		addLine([-halfWidth, ridge, -middle - reach], [halfWidth, ridge, -middle - reach], hot, 0.6);
		for (const x of [-halfWidth, halfWidth]) {
			addLine([x, top, -middle + reach], [x, ridge, -middle - reach], hot, 0.6);
			addLine([x, ridge, -middle - reach], [x, top, -middle - reach], hot, 0.6);
		}
	}
	profile.push(new Vector2(SEGMENT, top), new Vector2(SEGMENT, top - 0.04));
	const standGeometry = new ExtrudeGeometry(new Shape(profile), {
		depth: halfWidth * 2,
		bevelEnabled: false
	});
	standGeometry.rotateY(Math.PI / 2).translate(-halfWidth, 0, 0);

	for (const x of [-halfWidth, halfWidth]) {
		addLine([x, base, 0], [x, base, -SEGMENT], hot, 0.55);
		addLine([x, top, 0], [x, top, -SEGMENT], hot, 0.8);
		for (let bay = 0; bay < SEGMENT_BAYS; bay++) {
			addLine([x, 0, -bay * BAY], [x, top, -bay * BAY], hot, 0.8);
		}
	}

	const lineGeometry = new BufferGeometry();
	lineGeometry.setAttribute('position', new BufferAttribute(new Float32Array(linePositions), 3));
	lineGeometry.setAttribute('color', new BufferAttribute(new Float32Array(lineColors), 3));
	const lineMaterial = new ShaderMaterial({
		uniforms,
		vertexColors: true,
		transparent: true,
		blending: AdditiveBlending,
		depthWrite: false,
		vertexShader: /* glsl */ `
					varying vec3 vColor;
					varying float vDepth;
					varying float vZ;
					void main() {
						vColor = color;
						vZ = (modelMatrix * vec4(position, 1.0)).z;
						vec4 view = modelViewMatrix * vec4(position, 1.0);
						vDepth = -view.z;
						gl_Position = projectionMatrix * view;
					}`,
		fragmentShader: /* glsl */ `
					uniform float reveal;
					varying vec3 vColor;
					varying float vDepth;
					varying float vZ;
					${FOG}
					${BUILT}
					void main() {
						// The far end is drawn piece by piece
						float shape = built(vZ, hash(floor(vZ * 5.0)));
						gl_FragColor = vec4(vColor * fog(vDepth) * reveal * shape, 1.0);
						#include <colorspace_fragment>
					}`
	});

	/* ---------- Background volumes: rows of dark spines with running data ---------- */
	const spines: { matrix: Matrix4; color: Color; seed: number }[] = [];
	// `back`: distance from the middle of the aisle of the panel the spines lean on, `out`: which way they face
	const addSpines = (back: number, out: -1 | 1, y: number, scale: number) => {
		let z = -0.06;
		while (z > -SEGMENT + 0.1) {
			// Gaps between groups of spines
			if (random() < 0.05) z -= 0.15 + random() * 0.35;
			const thickness = 0.05 + random() * 0.09;
			const height = (0.55 + random() * 0.33) * scale;
			const depth = (0.28 + random() * 0.12) * Math.sqrt(scale);
			if (z - thickness < -SEGMENT) break;
			const matrix = new Matrix4().makeScale(depth, height, thickness);
			matrix.setPosition(back + (out * depth) / 2, y + height / 2, z - thickness / 2);
			const pick = random();
			const color = pick < 0.68 ? hot : pick < 0.93 ? alt : accent;
			spines.push({ matrix, color, seed: random() * 100 });
			z -= thickness + 0.012;
		}
	};
	for (const side of [-1, 1] as const) {
		for (const y of BOARDS.slice(0, -1)) {
			addSpines(side * (SHELF_X + SHELF_DEPTH - 0.03), side < 0 ? 1 : -1, y, 1);
		}
		addSpines(side * (ISLAND.halfWidth - 0.32), side, ISLAND.base, 0.58);
	}

	const spineGeometry = new BoxGeometry(1, 1, 1);
	const spineSeeds = new Float32Array(spines.map(({ seed }) => seed));
	spineGeometry.setAttribute('seed', new InstancedBufferAttribute(spineSeeds, 1));
	const spineMaterial = new ShaderMaterial({
		uniforms,
		vertexShader: /* glsl */ `
				attribute float seed;
				uniform float reveal;
				varying vec2 vUv;
				varying vec3 vColor;
				varying float vSeed;
				varying float vFront;
				varying float vDepth;
				varying float vArrive;
				${FOG}
				${BUILT}
				void main() {
					vUv = uv;
					vColor = instanceColor;
					// Every segment shows different data
					vSeed = seed + mod(modelMatrix[3].z * 0.37, 50.0);
					vFront = abs(normal.x);
					vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
					// Spines slide in from the back of the shelf, at first and then whenever new shelves appear
					float arrive = smoothstep(0.0, 1.0, clamp(reveal * 2.0 - hash(seed), 0.0, 1.0));
					vArrive = min(arrive, built(world.z, hash(vSeed)));
					// (on the island they rise from the base)
					if (abs(world.x) > 1.0) world.x += sign(world.x) * (1.0 - vArrive) * 0.5;
					else world.y -= (1.0 - vArrive) * 0.5;
					vec4 view = viewMatrix * world;
					vDepth = -view.z;
					gl_Position = projectionMatrix * view;
				}`,
		fragmentShader: /* glsl */ `
				uniform float time;
				uniform float reveal;
				varying vec2 vUv;
				varying vec3 vColor;
				varying float vSeed;
				varying float vFront;
				varying float vDepth;
				varying float vArrive;
				${FOG}
				void main() {
					vec2 border = min(vUv, 1.0 - vUv);
					vec2 w = fwidth(vUv);
					float edge = 1.0 - smoothstep(0.0, 1.5, min(border.x / w.x, border.y / w.y));
					// Column of glyph-like dashes that keeps changing
					float row = floor(vUv.y * 26.0);
					float tick = floor(time * (0.4 + hash(vSeed) * 1.4) + vSeed);
					float on = step(0.52, hash(row * 7.13 + vSeed * 3.7 + tick));
					float wide = 0.12 + 0.24 * hash(row + vSeed);
					float dash = on * step(abs(vUv.x - 0.5), wide) * step(0.35, fract(vUv.y * 26.0));
					dash *= step(0.12, vUv.y) * step(vUv.y, 0.86);
					// Far away the dashes are smaller than a pixel: use their average instead
					dash = mix(dash, 0.12, smoothstep(0.3, 0.8, w.y * 26.0));
					float light = 0.03 + edge * 0.2 + dash * 0.55 * vFront;
					// Brighter while it takes its place
					light = light * vArrive + vArrive * (1.0 - vArrive) * 1.4 * (0.3 + edge);
					gl_FragColor = vec4(vColor * light * fog(vDepth) * reveal, 1.0);
					#include <colorspace_fragment>
				}`
	});
	const spineMesh = new InstancedMesh(spineGeometry, spineMaterial, spines.length);
	spines.forEach(({ matrix, color }, i) => {
		spineMesh.setMatrixAt(i, matrix);
		spineMesh.setColorAt(i, color);
	});
	spineMesh.computeBoundingSphere();

	/* ---------- Segments: enough copies to fill the reach on both sides of the visitor ---------- */
	const segments = Array.from({ length: Math.ceil((REACH * 2) / SEGMENT) + 1 }, () => {
		const segment = new Group();
		// The copies share the instance buffers
		const copy = new InstancedMesh(spineGeometry, spineMaterial, 0);
		copy.instanceMatrix = spineMesh.instanceMatrix;
		copy.instanceColor = spineMesh.instanceColor;
		copy.count = spineMesh.count;
		copy.boundingSphere = spineMesh.boundingSphere;
		segment.add(copy, new LineSegments(lineGeometry, lineMaterial), new Mesh(standGeometry, dark));
		scene.add(segment);
		return segment;
	});

	/* ---------- Particles: dust, data rain, distant towers, the core at the end ---------- */
	const count = small ? 0.5 : 1;
	const positions: number[] = [];
	const colors: number[] = [];
	// x: fall speed, y: size, z: seed, w: 1 for the points of the rotating core
	const params: number[] = [];
	const addPoint = (
		x: number,
		y: number,
		z: number,
		color: Color,
		intensity: number,
		speed: number,
		size: number,
		core = 0
	) => {
		positions.push(x, y, z);
		colors.push(color.r * intensity, color.g * intensity, color.b * intensity);
		params.push(speed, size, random(), core);
	};

	for (let i = 0; i < 1100 * count; i++) {
		const color = random() < 0.7 ? hot : alt;
		addPoint((random() - 0.5) * 4, random() * 4.5, random() * 40, color, 0.7, 0.05, 1);
	}
	for (let i = 0; i < 210 * count; i++) {
		// Rain columns behind the shelves
		const side = random() < 0.5 ? -1 : 1;
		const x = side * (4 + random() * 14);
		const z = random() * 84;
		const top = random() * 14;
		const speed = 0.5 + random() * 1.4;
		const color = random() < 0.75 ? hot : alt;
		for (let j = 0; j < 22; j++) addPoint(x, top + j * 0.16, z, color, 1 - j / 24, speed, 1.5);
	}
	for (let i = 0; i < 40; i++) {
		// Towers: vertical edges and floors made of points
		const side = random() < 0.5 ? -1 : 1;
		const x = side * (7 + random() * 13);
		const z = random() * 84;
		const width = 1 + random() * 2.2;
		const height = 4 + random() * 9;
		const color = random() < 0.8 ? hot : alt;
		for (let j = 0; j < 260 * count; j++) {
			const corner = Math.floor(random() * 4);
			const along = random();
			const onFloor = random() < 0.45;
			const y = onFloor ? (Math.floor(random() * 9) / 8) * height : random() * height;
			const px = onFloor && corner % 2 ? along : corner & 1;
			const pz = onFloor && !(corner % 2) ? along : corner >> 1;
			addPoint(x + (px - 0.5) * width, y, z + (pz - 0.5) * width, color, 1.6, 0, 1.4);
		}
	}
	const corePoints = Math.round(3200 * count);
	for (let i = 0; i < corePoints; i++) {
		// Evenly spread over a sphere (golden angle)
		const y = 1 - (2 * (i + 0.5)) / corePoints;
		const radius = Math.sqrt(1 - y * y);
		const angle = i * 2.399963;
		const color = random() < 0.8 ? hot : accent;
		addPoint(Math.cos(angle) * radius, y, Math.sin(angle) * radius, color, 1.1, 0, 1.5, 1);
	}

	const pointGeometry = new BufferGeometry();
	pointGeometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
	pointGeometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
	pointGeometry.setAttribute('params', new BufferAttribute(new Float32Array(params), 4));
	const particles = new Points(
		pointGeometry,
		new ShaderMaterial({
			uniforms,
			vertexColors: true,
			transparent: true,
			blending: AdditiveBlending,
			depthWrite: false,
			vertexShader: /* glsl */ `
				attribute vec4 params;
				uniform float time;
				uniform float reveal;
				uniform float pixelRatio;
				varying vec3 vColor;
				${FOG}
				void main() {
					vec3 p = position;
					float visibility = 1.0;
					if (params.w > 0.5) {
						float a = time * 0.18;
						p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
						float wave = sin(p.y * 7.0 + time * 1.3) * sin(p.x * 5.0 - time * 0.9);
						// Now and then a slice of the sphere slips sideways
						float slice = floor(p.y * 9.0);
						float slip = step(0.93, hash(slice + floor(time * 5.0)));
						p *= 1.75 + 0.22 * wave;
						p.x += slip * (hash(slice) - 0.5) * 1.6;
						p += vec3(0.0, 2.3, cameraPosition.z - ${CORE_DISTANCE.toFixed(1)});
						visibility = 2.2;
					} else {
						if (params.x > 0.0) {
							p.y = mod(p.y - time * params.x, params.x > 0.3 ? 14.0 : 4.5);
							visibility = 0.55 + 0.45 * sin(time * 2.0 + params.z * 40.0);
						}
						// What is left behind comes back ahead: dust within 20 m, rain and towers within 42 m
						float range = params.x > 0.0 && params.x < 0.3 ? 20.0 : 42.0;
						float along = mod(p.z - cameraPosition.z + range, range * 2.0) - range;
						p.z = cameraPosition.z + along;
						visibility *= 1.0 - smoothstep(range - 5.0, range, abs(along));
					}
					// Points gather from a cloud while the library loads
					vec3 burst = vec3(hash(params.z), hash(params.z + 1.0), hash(params.z + 2.0)) - 0.5;
					p += burst * 5.0 * pow(1.0 - reveal, 2.0);
					vec4 view = modelViewMatrix * vec4(p, 1.0);
					float depth = max(-view.z, 0.01);
					vColor = color * visibility * fog(depth * 0.7) * reveal * smoothstep(0.2, 1.2, depth);
					gl_Position = projectionMatrix * view;
					gl_PointSize = clamp(params.y * pixelRatio * 13.0 / depth, 1.0, 5.0 * pixelRatio);
				}`,
			fragmentShader: /* glsl */ `
				varying vec3 vColor;
				void main() {
					gl_FragColor = vec4(vColor, 1.0);
					#include <colorspace_fragment>
				}`
		})
	);
	particles.frustumCulled = false;
	scene.add(particles);

	/* ---------- Signs over the shelves ---------- */
	const signs = plan.signs.map(({ label, type, side, z }) => {
		const { texture, ratio } = signTexture(label, colorOf(type, palette));
		// Long names shrink instead of crossing the aisle
		const width = Math.min(0.36 * ratio, 1.25);
		const geometry = new PlaneGeometry(width, width / ratio);
		const period = plan.periods[side];
		// A side can start over more than once within reach
		const copies = Array.from({ length: Math.ceil((REACH * 2) / period) + 1 }, () => {
			const sign = new Mesh(
				geometry,
				new MeshBasicMaterial({
					map: texture,
					// Below full brightness, or the bloom would swallow the letters
					color: '#b4b4b4',
					transparent: true,
					side: DoubleSide,
					depthWrite: false
				})
			);
			sign.position.set(side * (SHELF_X - 0.4 - width / 2), SHELF_TOP + 0.3, 0);
			scene.add(sign);
			return sign;
		});
		return { copies, period, z: z - 0.05 };
	});

	const update = (eyeZ: number) => {
		floor.position.z = eyeZ;

		// The shelves start at the entrance (z = 0) and go on forever
		const front = Math.min(0, eyeZ + REACH);
		const back = Math.min(0, eyeZ - REACH);
		backing.visible = front > back;
		backing.position.z = (front + back) / 2;
		backing.scale.z = Math.max(0.001, front - back);

		// Each segment jumps ahead by the whole row once it is out of reach
		const first = Math.max(0, Math.floor((-eyeZ - REACH) / SEGMENT));
		segments.forEach((segment, i) => {
			const step = first + MathUtils.euclideanModulo(i - first, segments.length);
			segment.position.z = -step * SEGMENT;
		});

		for (const { copies, period, z } of signs) {
			const laps = lapsAround(z, period, eyeZ);
			copies.forEach((sign, i) => {
				sign.visible = i < laps.length;
				if (!sign.visible) return;
				sign.position.z = z - laps[i] * period;
				sign.material.opacity =
					1 - MathUtils.smoothstep(Math.abs(sign.position.z - eyeZ), REACH - 6, REACH - 1);
			});
		}
	};

	return { scene, uniforms, update };
};
