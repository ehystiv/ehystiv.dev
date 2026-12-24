// The 3D world of the library: an aisle of shelves in a dark data space. Everything is generated,
// no models or images to download. `time` drives every animation, `reveal` (0 to 1) the materialization.
import {
	AdditiveBlending,
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	Color,
	DoubleSide,
	Group,
	InstancedBufferAttribute,
	InstancedMesh,
	LineSegments,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	PlaneGeometry,
	Points,
	Scene,
	ShaderMaterial,
	type IUniform
} from 'three';
import { coverTexture, signTexture } from './textures';
import {
	BAY,
	BOARDS,
	COVER_H,
	COVER_W,
	SHELF_DEPTH,
	SHELF_X,
	type Floorplan,
	type Volume,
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

export interface Cover {
	volume: Volume;
	mesh: Mesh<BoxGeometry, MeshBasicMaterial[]>;
	/** 0 at rest, 1 when hovered or selected; eased by the caller. */
	glow: number;
}

export interface World {
	scene: Scene;
	covers: Cover[];
	uniforms: { time: IUniform<number>; reveal: IUniform<number>; pixelRatio: IUniform<number> };
}

const SHELF_TOP = BOARDS[BOARDS.length - 1];

// Deterministic PRNG: the library looks the same on every visit
const createRandom = (seed: number) => () =>
	(seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

const FOG = /* glsl */ `
	float fog(float depth) { return exp(-depth * depth * 0.0042); }
	float hash(float n) { return fract(sin(n) * 43758.5453); }
`;

export const createWorld = (plan: Floorplan, palette: Palette, small: boolean): World => {
	const scene = new Scene();
	scene.background = new Color(palette.bg);
	const random = createRandom(77);
	const uniforms = { time: { value: 0 }, reveal: { value: 0 }, pixelRatio: { value: 1 } };
	const accent = new Color(palette.accent);
	const alt = new Color(palette.alt);
	const hot = new Color(palette.hot);
	const length = plan.bays * BAY;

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
					float aisle = 1.0 - smoothstep(1.2, 2.4, abs(vWorld.x));
					float lines = grid(vWorld.xz, 0.85) * (0.16 + 0.24 * aisle);
					// A pulse of light runs along the aisle
					float pulse = fract((vWorld.z + time * 3.0) / 26.0);
					lines *= 1.0 + 2.5 * smoothstep(0.94, 1.0, pulse) * aisle;
					float edge = exp(-abs(abs(vWorld.x) - ${SHELF_X.toFixed(2)}) * 5.0);
					vec3 color = line * lines + glow * edge * 0.22;
					gl_FragColor = vec4(color * fog(vDepth) * reveal, 1.0);
					#include <colorspace_fragment>
				}`
		})
	);
	floor.rotation.x = -Math.PI / 2;
	floor.position.z = -length / 2;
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

	const dark = new MeshBasicMaterial({ color: '#07050f' });
	const boardGeometry = new BoxGeometry(SHELF_DEPTH, 0.04, length);
	for (const side of [-1, 1]) {
		const front = side * SHELF_X;
		const back = side * (SHELF_X + SHELF_DEPTH);
		const panel = new Mesh(new BoxGeometry(0.04, SHELF_TOP, length), dark);
		panel.position.set(back, SHELF_TOP / 2, -length / 2);
		scene.add(panel);

		for (const y of BOARDS) {
			const board = new Mesh(boardGeometry, dark);
			board.position.set(side * (SHELF_X + SHELF_DEPTH / 2), y - 0.02, -length / 2);
			scene.add(board);
			addLine([front, y, 0], [front, y, -length], hot, y === SHELF_TOP ? 1 : 0.55);
		}
		for (let bay = 0; bay <= plan.bays; bay++) {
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

	const lineGeometry = new BufferGeometry();
	lineGeometry.setAttribute('position', new BufferAttribute(new Float32Array(linePositions), 3));
	lineGeometry.setAttribute('color', new BufferAttribute(new Float32Array(lineColors), 3));
	scene.add(
		new LineSegments(
			lineGeometry,
			new ShaderMaterial({
				uniforms,
				vertexColors: true,
				transparent: true,
				blending: AdditiveBlending,
				depthWrite: false,
				vertexShader: /* glsl */ `
					varying vec3 vColor;
					varying float vDepth;
					void main() {
						vColor = color;
						vec4 view = modelViewMatrix * vec4(position, 1.0);
						vDepth = -view.z;
						gl_Position = projectionMatrix * view;
					}`,
				fragmentShader: /* glsl */ `
					uniform float reveal;
					varying vec3 vColor;
					varying float vDepth;
					${FOG}
					void main() {
						gl_FragColor = vec4(vColor * fog(vDepth) * reveal, 1.0);
						#include <colorspace_fragment>
					}`
			})
		)
	);

	/* ---------- Background volumes: rows of dark spines with running data ---------- */
	const spines: { matrix: Matrix4; color: Color; seed: number }[] = [];
	for (const side of [-1, 1]) {
		for (let shelf = 0; shelf < BOARDS.length - 1; shelf++) {
			let z = -0.06;
			while (z > -length + 0.1) {
				// Gaps between groups of spines
				if (random() < 0.05) z -= 0.15 + random() * 0.35;
				const thickness = 0.05 + random() * 0.09;
				const height = 0.55 + random() * 0.33;
				const depth = 0.28 + random() * 0.12;
				if (z - thickness < -length) break;
				const matrix = new Matrix4().makeScale(depth, height, thickness);
				matrix.setPosition(
					side * (SHELF_X + SHELF_DEPTH - 0.03 - depth / 2),
					BOARDS[shelf] + height / 2,
					z - thickness / 2
				);
				const pick = random();
				const color = pick < 0.68 ? hot : pick < 0.93 ? alt : accent;
				spines.push({ matrix, color, seed: random() * 100 });
				z -= thickness + 0.012;
			}
		}
	}

	const spineGeometry = new BoxGeometry(1, 1, 1);
	const spineSeeds = new Float32Array(spines.map(({ seed }) => seed));
	spineGeometry.setAttribute('seed', new InstancedBufferAttribute(spineSeeds, 1));
	const spineMesh = new InstancedMesh(
		spineGeometry,
		new ShaderMaterial({
			uniforms,
			vertexShader: /* glsl */ `
				attribute float seed;
				uniform float reveal;
				varying vec2 vUv;
				varying vec3 vColor;
				varying float vSeed;
				varying float vFront;
				varying float vDepth;
				${FOG}
				void main() {
					vUv = uv;
					vColor = instanceColor;
					vSeed = seed;
					vFront = abs(normal.x);
					vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
					// Spines slide in from the back of the shelf while the library loads
					float arrive = smoothstep(0.0, 1.0, clamp(reveal * 2.0 - hash(seed), 0.0, 1.0));
					world.x += sign(world.x) * (1.0 - arrive) * 0.5;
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
					gl_FragColor = vec4(vColor * light * fog(vDepth) * reveal, 1.0);
					#include <colorspace_fragment>
				}`
		}),
		spines.length
	);
	spines.forEach(({ matrix, color }, i) => {
		spineMesh.setMatrixAt(i, matrix);
		spineMesh.setColorAt(i, color);
	});
	spineMesh.frustumCulled = false;
	scene.add(spineMesh);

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

	for (let i = 0; i < 700 * count; i++) {
		const color = random() < 0.7 ? hot : alt;
		addPoint(
			(random() - 0.5) * 4,
			random() * 4.5,
			5 - random() * (length + 9),
			color,
			0.7,
			0.05,
			1
		);
	}
	for (let i = 0; i < 130 * count; i++) {
		// Rain columns behind the shelves
		const side = random() < 0.5 ? -1 : 1;
		const x = side * (4 + random() * 14);
		const z = 8 - random() * (length + 26);
		const top = random() * 14;
		const speed = 0.5 + random() * 1.4;
		const color = random() < 0.75 ? hot : alt;
		for (let j = 0; j < 22; j++) addPoint(x, top + j * 0.16, z, color, 1 - j / 24, speed, 1.5);
	}
	for (let i = 0; i < 22; i++) {
		// Towers: vertical edges and floors made of points
		const side = random() < 0.5 ? -1 : 1;
		const x = side * (7 + random() * 13);
		const z = 4 - random() * (length + 24);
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
			uniforms: { ...uniforms, coreZ: { value: plan.end - 6 } },
			vertexColors: true,
			transparent: true,
			blending: AdditiveBlending,
			depthWrite: false,
			vertexShader: /* glsl */ `
				attribute vec4 params;
				uniform float time;
				uniform float reveal;
				uniform float pixelRatio;
				uniform float coreZ;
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
						p += vec3(0.0, 2.3, coreZ);
						visibility = 2.2;
					} else if (params.x > 0.0) {
						p.y = mod(p.y - time * params.x, params.x > 0.3 ? 14.0 : 4.5);
						visibility = 0.55 + 0.45 * sin(time * 2.0 + params.z * 40.0);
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
	const signs = new Group();
	for (const { label, type, side, z } of plan.signs) {
		const { texture, ratio } = signTexture(label, colorOf(type, palette));
		// Long names shrink instead of crossing the aisle
		const width = Math.min(0.36 * ratio, 1.25);
		const sign = new Mesh(
			new PlaneGeometry(width, width / ratio),
			new MeshBasicMaterial({
				map: texture,
				// Below full brightness, or the bloom would swallow the letters
				color: '#b4b4b4',
				transparent: true,
				side: DoubleSide,
				depthWrite: false
			})
		);
		sign.position.set(side * (SHELF_X - 0.55 - width / 2), SHELF_TOP + 0.3, z - 0.05);
		signs.add(sign);
	}
	scene.add(signs);

	/* ---------- Real volumes ---------- */
	const coverGeometry = new BoxGeometry(COVER_W, COVER_H, 0.06);
	const covers = plan.volumes.map((volume): Cover => {
		const color = colorOf(volume.type, palette);
		const edge = new MeshBasicMaterial({ color });
		const face = new MeshBasicMaterial({ map: coverTexture(volume, color, small ? 0.75 : 1) });
		const mesh = new Mesh(coverGeometry, [edge, edge, edge, edge, face, edge]);
		mesh.position.set(volume.x, volume.y, volume.z);
		mesh.rotation.y = volume.rotation;
		scene.add(mesh);
		return { volume, mesh, glow: 0 };
	});

	return { scene, covers, uniforms };
};
