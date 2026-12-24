// Easter egg of the 3D library: a cat that sleeps in a hiding place. Each time it is found it moves
// to the next one; after the last it waits by the entrance, on later visits too.
import {
	BoxGeometry,
	Color,
	ConeGeometry,
	EdgesGeometry,
	Group,
	LineBasicMaterial,
	LineSegments,
	MathUtils,
	Mesh,
	MeshBasicMaterial,
	type BufferGeometry
} from 'three';
import { BAY, BOARDS, SHELF_X, type Floorplan } from './volumes';
import type { Palette } from './world';

interface Spot {
	x: number;
	y: number;
	z: number;
	rotation: number;
	/** On a shelf the tail hangs over the edge, on the floor it lies flat. */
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
const TAIL_PARTS = 7;
const TAIL_PART = 0.06;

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

export const createCat = (plan: Floorplan, palette: Palette): Cat => {
	const top = BOARDS[BOARDS.length - 1];
	const onShelf = (side: -1 | 1, bay: number): Spot => ({
		x: side * (SHELF_X + 0.15),
		y: top,
		z: -(bay + 0.5) * BAY,
		rotation: (-side * Math.PI) / 2,
		hanging: true
	});
	const spots: Spot[] = [
		onShelf(1, 1),
		onShelf(-1, plan.bays - 1),
		{ x: 0.95, y: 0, z: plan.end - 0.7, rotation: -0.3, hanging: false },
		// Home, by the entrance
		{ x: -0.95, y: 0, z: 0.7, rotation: 0.3, hanging: false }
	];

	/* ---------- Model: dark solids with neon edges, facing +Z ---------- */
	const group = new Group();
	const fur = new MeshBasicMaterial({ color: '#07050f' });
	const line = new LineBasicMaterial({ color: palette.alt });
	const eyeMaterial = new MeshBasicMaterial({ color: palette.accent });
	const lineColor = new Color(palette.alt);
	const eyeColor = new Color(palette.accent);

	const addSolid = (parent: Group, geometry: BufferGeometry, x: number, y: number, z: number) => {
		const solid = new Mesh(geometry, fur);
		solid.position.set(x, y, z);
		solid.add(new LineSegments(new EdgesGeometry(geometry), line));
		parent.add(solid);
		return solid;
	};

	const body = new Group();
	addSolid(body, new BoxGeometry(0.42, 0.18, 0.24), 0, 0.09, 0);
	addSolid(body, new BoxGeometry(0.18, 0.05, 0.22), 0.09, 0.205, 0);
	group.add(body);
	for (const x of [-0.17, -0.06]) {
		addSolid(group, new BoxGeometry(0.07, 0.05, 0.1), x, 0.025, 0.16);
	}

	const head = new Group();
	addSolid(head, new BoxGeometry(0.2, 0.16, 0.16), 0, 0, 0);
	addSolid(head, new BoxGeometry(0.08, 0.05, 0.03), 0, -0.04, 0.095);
	const eyes: Mesh[] = [];
	for (const side of [-1, 1]) {
		const ear = addSolid(head, new ConeGeometry(0.05, 0.09, 4), side * 0.063, 0.12, 0);
		ear.rotation.y = Math.PI / 4;
		const eye = new Mesh(new BoxGeometry(0.042, 0.042, 0.01), eyeMaterial);
		eye.position.set(side * 0.052, 0.02, 0.083);
		head.add(eye);
		eyes.push(eye);
	}
	group.add(head);

	// Each part hangs from the previous one, so that small turns add up to a curve
	const tail: Group[] = [];
	for (let i = 0; i < TAIL_PARTS; i++) {
		const joint = new Group();
		if (i === 0) joint.position.set(0.17, 0.03, 0.14);
		else joint.position.y = -TAIL_PART;
		addSolid(joint, new BoxGeometry(0.045, TAIL_PART, 0.045), 0, -TAIL_PART / 2, 0);
		(tail[i - 1] ?? group).add(joint);
		tail.push(joint);
	}

	const hitbox = new Mesh(new BoxGeometry(0.62, 0.46, 0.44), fur);
	hitbox.position.set(0, 0.2, 0.05);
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
		const { x, y, z, rotation } = spots[placed];
		group.position.set(x, y, z);
		group.rotation.y = rotation;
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
				presence = instant ? 0 : Math.max(0, presence - dt * 2.5);
				if (presence === 0) {
					placed = spot;
					place();
				}
			}
			if (placed === spot) presence = instant ? 1 : Math.min(1, presence + dt * 2.5);
			wake += (Number(awake) - wake) * (instant ? 1 : 1 - Math.exp(-dt * 7));

			// It dissolves like a broken signal: thinner and wider, with sideways jumps
			const gone = 1 - presence;
			group.scale.set(1 + gone * 0.6, Math.max(presence, 0.001), 1);
			group.visible = presence > 0;
			body.position.x = gone ? Math.sin(time * 90) * gone * 0.12 : 0;

			const { x, z, rotation, hanging } = spots[placed];
			body.scale.y = 1 + Math.sin(time * 1.6) * 0.035;
			head.position.set(-0.13, 0.15 + wake * 0.1, 0.15);
			// Awake, it looks at the visitor
			const toward = Math.atan2(eye.x - x, eye.z - z) - rotation;
			const turn = MathUtils.euclideanModulo(toward + Math.PI, Math.PI * 2) - Math.PI;
			head.rotation.y = MathUtils.clamp(turn, -1.1, 1.1) * wake;
			head.rotation.z = (1 - wake) * 0.14;
			// Closed eyes are thin lines; awake it blinks now and then
			const blink = time % 4.3 > 4.15 ? 0 : 1;
			for (const mesh of eyes) mesh.scale.y = 0.16 + 0.84 * wake * blink;

			tail.forEach((joint, i) => {
				const sway = Math.sin(time * (1.3 + wake) - i * 0.55) * (0.05 + i * 0.022);
				joint.rotation.z = sway + (hanging ? 0 : -0.16);
				if (i === 0) joint.rotation.x = hanging ? 0 : -Math.PI / 2;
			});

			const distance = Math.hypot(eye.x - x, eye.z - z);
			const light = Math.exp(-distance * distance * 0.0042) * reveal;
			line.color.copy(lineColor).multiplyScalar(light * (0.6 + wake * 0.25));
			eyeMaterial.color.copy(eyeColor).multiplyScalar(light * (0.5 + wake * 0.4));
		}
	};
};
