// Camera, input and render loop of the 3D library. Loaded on demand by view.ts.
import {
	MathUtils,
	PerspectiveCamera,
	Raycaster,
	Vector2,
	Vector3,
	WebGLRenderer,
	type Object3D
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { motionDisabled } from '../glitch-text';
import { createCat } from './cat';
import { builtAt, createCovers, type Cover } from './covers';
import { loadFonts } from './textures';
import type { Floorplan } from './volumes';
import { colorOf, createWorld, type Palette } from './world';

const EYE = 1.62;
/** How far from the middle the visitor can walk. */
const AISLE = 1.6;
const WALK_SPEED = 3.2;
const TURN_SPEED = 1.7;
/** Pointer travel (px) below which a press counts as a click. */
const CLICK_SLOP = 8;
const REVEAL_SECONDS = 2.2;
/** How close the visitor has to be to wake the cat with the Enter key. */
const CAT_REACH = 3.5;
/** A volume farther than this is reached with a jump: the flight would be a long blur. */
const JUMP = 20;

/** Something that can be selected: a volume (index) or the hidden cat. */
export type Target = number | 'cat';

export interface EngineOptions {
	canvas: HTMLCanvasElement;
	plan: Floorplan;
	palette: Palette;
	/** Something was clicked, or the visitor walked away from what was selected (null). */
	onSelect: (target: Target | null) => void;
	onMove: () => void;
	onLost: () => void;
}

/** Width of the strips of the canvas (px) covered by the interface. */
export interface Covered {
	top: number;
	right: number;
	bottom: number;
}

export interface Engine {
	setActive: (active: boolean) => void;
	/** Fly to a target, or back to the aisle. `covered` is what the card and the search field hide. */
	focus: (target: Target | null, covered?: Covered) => void;
	/** Index of the volume closest to the visitor. */
	closest: () => number;
	/** Current hiding place of the cat (0 to 3). */
	catSpot: () => number;
}

export const createEngine = async (options: EngineOptions): Promise<Engine> => {
	const { canvas, plan, palette, onSelect, onMove, onLost } = options;
	await loadFonts();

	const small = window.matchMedia('(max-width: 767px)').matches;
	// Far enough to see the three rows of shelves, on narrow screens too
	const startZ = small ? 6.6 : 4.4;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: false,
		powerPreference: 'high-performance'
	});
	const { scene, uniforms, update: updateWorld } = createWorld(plan, palette, small);
	const covers = createCovers(plan, palette, small);
	const cat = createCat(palette);
	scene.add(covers.group, cat.group);
	const camera = new PerspectiveCamera(62, 1, 0.05, 90);
	camera.rotation.order = 'YXZ';

	const composer = new EffectComposer(renderer);
	composer.renderTarget1.samples = composer.renderTarget2.samples = small ? 2 : 4;
	const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.26, 0.25, 0.12);
	composer.addPass(new RenderPass(scene, camera));
	composer.addPass(bloom);
	composer.addPass(new OutputPass());

	// `eye` is where the camera is, `goal` where it is heading
	const eye = { x: 0, y: EYE, z: startZ + 4, yaw: 0, pitch: 0, shiftX: 0, shiftY: 0 };
	const goal = { ...eye, z: startZ };
	const keys = new Set<string>();
	let selected: Target | null = null;
	/** Which copy of the selected volume: the library repeats itself. */
	let selectedLap = 0;
	let hovered: Cover | 'cat' | null = null;
	let active = false;
	let raf = 0;
	let last = 0;
	let width = 1;
	let height = 1;
	let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);

	/* ---------- Rendering ---------- */
	const resize = () => {
		width = Math.max(1, canvas.clientWidth);
		height = Math.max(1, canvas.clientHeight);
		renderer.setPixelRatio(ratio);
		renderer.setSize(width, height, false);
		composer.setPixelRatio(ratio);
		composer.setSize(width, height);
		uniforms.pixelRatio.value = ratio;
		camera.aspect = width / height;
		// Keep both walls in view on portrait screens
		camera.fov = MathUtils.clamp(62 + (1 - camera.aspect) * 26, 62, 76);
		camera.updateProjectionMatrix();
		requestFrame();
	};

	const animating = () => active && !document.hidden && !motionDisabled();

	// Slow device (below ~22 fps): fewer pixels first, then no bloom. The threshold stays clear of
	// 30 fps, the cap that phones apply in low power mode.
	let slowFrames = 0;
	const watchSpeed = (elapsed: number) => {
		slowFrames = elapsed > 0.045 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
		if (slowFrames < 45) return;
		slowFrames = 0;
		if (ratio > 1) {
			ratio = Math.max(1, ratio - 0.4);
			resize();
		} else {
			bloom.enabled = false;
		}
	};

	const step = (dt: number, instant: boolean) => {
		const turn = Number(keys.has('left')) - Number(keys.has('right'));
		const walk = Number(keys.has('forward')) - Number(keys.has('back'));
		if (turn || walk) {
			leave();
			goal.yaw += turn * TURN_SPEED * dt;
			move(walk * WALK_SPEED * dt);
		}

		const ease = instant ? 1 : 1 - Math.exp(-dt * 4.5);
		// Dragging has to feel direct: looking around follows faster than flying to a volume
		const easeLook = instant ? 1 : 1 - Math.exp(-dt * (selected === null ? 12 : 4.5));
		eye.x += (goal.x - eye.x) * ease;
		eye.y += (goal.y - eye.y) * ease;
		eye.z += (goal.z - eye.z) * ease;
		eye.shiftX += (goal.shiftX - eye.shiftX) * ease;
		eye.shiftY += (goal.shiftY - eye.shiftY) * ease;
		eye.yaw += (goal.yaw - eye.yaw) * easeLook;
		eye.pitch += (goal.pitch - eye.pitch) * easeLook;

		camera.position.set(eye.x, eye.y, eye.z);
		camera.rotation.set(eye.pitch, eye.yaw, 0);
		// Shift the picture so that the selected volume is centered in the area left free by the card
		camera.setViewOffset(width, height, eye.shiftX, eye.shiftY, width, height);

		updateWorld(eye.z);
		covers.update(eye.z, instant);
		for (const cover of covers.live()) {
			const isSelected = cover.index === selected && cover.lap === selectedLap;
			const target = isSelected ? 1 : cover === hovered ? 0.7 : 0;
			cover.glow += (target - cover.glow) * (instant ? 1 : 1 - Math.exp(-dt * 10));
			paintCover(cover);
		}
		cat.update({
			dt,
			instant,
			time: uniforms.time.value,
			reveal: uniforms.reveal.value,
			awake: selected === 'cat' || hovered === 'cat',
			eye
		});
	};

	const paintCover = ({ mesh, volume, index, z, glow }: Cover) => {
		const drift = Math.sin(uniforms.time.value * 1.1 + index * 1.7) * 0.012;
		mesh.position.y = volume.y + drift * (1 - glow);
		const built = builtAt(eye.z - z);
		mesh.scale.setScalar((0.6 + 0.4 * built) * (1 + glow * 0.06));
		const distance = Math.hypot(eye.x - volume.x, eye.z - z);
		const light = (0.55 + glow * 0.2) * Math.exp(-distance * distance * 0.0035) * built;
		const amount = light * uniforms.reveal.value;
		const [edges, face] = mesh.material;
		face.color.setScalar(amount);
		// The edges take the pure color: dimmer, or the bloom would hide the cover
		edges.color.set(colorOf(volume.type, palette)).multiplyScalar(amount * 0.7);
	};

	const frame = (now: number) => {
		raf = 0;
		if (!active) return;
		const running = animating();
		const elapsed = last ? (now - last) / 1000 : 0;
		last = running ? now : 0;
		// With motion off nothing moves on its own: the camera jumps to where it has to be.
		// Held keys still walk, a short step per frame.
		const dt = running ? Math.min(elapsed, 0.05) : 1 / 60;
		if (running) {
			uniforms.time.value += dt;
			uniforms.reveal.value = Math.min(1, uniforms.reveal.value + dt / REVEAL_SECONDS);
			watchSpeed(elapsed);
		} else {
			uniforms.reveal.value = 1;
		}
		step(dt, !running);
		composer.render(dt);
		canvas.dataset.ready = 'true';
		if (running || (keys.size > 0 && !document.hidden)) requestFrame();
	};

	const requestFrame = () => {
		if (active && !raf) raf = requestAnimationFrame(frame);
	};

	/* ---------- Movement ---------- */
	const clampGoal = () => {
		goal.x = MathUtils.clamp(goal.x, -AISLE, AISLE);
		goal.z = Math.min(goal.z, startZ); // the entrance; the other way there is no end
		goal.pitch = MathUtils.clamp(goal.pitch, -0.9, 0.9);
	};

	const move = (distance: number) => {
		goal.x -= Math.sin(goal.yaw) * distance;
		goal.z -= Math.cos(goal.yaw) * distance;
		clampGoal();
	};

	// Any movement closes the selected volume and brings the camera back into the aisle
	const leave = () => {
		onMove();
		if (selected === null) return;
		release();
		onSelect(null);
	};

	const setSelected = (target: Target | null) => {
		// Once found, the cat looks for another place as soon as nobody is watching it
		if (selected === 'cat' && target !== 'cat') cat.moveOn();
		selected = target;
	};

	const release = () => {
		setSelected(null);
		goal.y = EYE;
		goal.shiftX = goal.shiftY = 0;
		if (goal.pitch < -0.5) goal.pitch = 0; // was looking down at the island
		clampGoal();
	};

	const focus: Engine['focus'] = (target, covered = { top: 0, right: 0, bottom: 0 }) => {
		if (target === null) {
			if (selected !== null) {
				release();
				goal.x = 0;
				goal.pitch = 0;
				// Face down the aisle again, taking the shorter way around
				goal.yaw = Math.round(goal.yaw / (Math.PI * 2)) * Math.PI * 2;
			}
		} else {
			setSelected(target);
			const place = target === 'cat' ? catView() : volumeView(target);
			if (Math.abs(place.z - eye.z) > JUMP) eye.z = place.z + JUMP / 2;
			// Size to fit in the free area, and how near and far the camera may stop
			const [fitWidth, fitHeight, near, far] =
				target === 'cat' ? [0.95, 0.93, 0.84, 1.6] : [1.05, 1.5, 1.35, 2.3];
			const { x, y, z, rotation, tilt } = place;
			const freeWidth = width - covered.right;
			const freeHeight = height - covered.top - covered.bottom;
			// Far enough to fit the target in the free area, near enough to read it
			const fov = Math.tan(MathUtils.degToRad(camera.fov) / 2) * 2;
			const distance = MathUtils.clamp(
				Math.max(
					(fitHeight * height) / (freeHeight * fov),
					(fitWidth * height) / (freeWidth * fov)
				),
				near,
				far
			);
			// Straight in front of the target, from above when it leans back
			const reach = Math.cos(tilt) * distance;
			goal.x = x + Math.sin(rotation) * reach;
			goal.y = y + Math.sin(tilt) * distance;
			goal.z = z + Math.cos(rotation) * reach;
			goal.pitch = -tilt;
			goal.yaw = goal.yaw + shortestTurn(goal.yaw, rotation);
			goal.shiftX = covered.right / 2;
			goal.shiftY = (covered.bottom - covered.top) / 2;
		}
		requestFrame();
	};

	// The copy that was clicked, or else the closest one
	const volumeView = (index: number) => {
		const clicked = hovered !== null && hovered !== 'cat' && hovered.index === index;
		const { lap, z } = clicked ? (hovered as Cover) : covers.nearest(index, eye.z);
		selectedLap = lap;
		return { ...plan.volumes[index], z };
	};

	const catView = () => {
		const { position, rotation } = cat.group;
		return { x: position.x, y: position.y + 0.12, z: position.z, rotation: rotation.y, tilt: 0 };
	};

	const shortestTurn = (from: number, to: number) =>
		MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;

	/* ---------- Pointer ---------- */
	const raycaster = new Raycaster();
	const pointer = new Vector2();
	const worldPosition = new Vector3();

	const pick = (event: PointerEvent): Cover | 'cat' | null => {
		const box = canvas.getBoundingClientRect();
		pointer.set(
			((event.clientX - box.left) / box.width) * 2 - 1,
			1 - ((event.clientY - box.top) / box.height) * 2
		);
		raycaster.setFromCamera(pointer, camera);
		const targets: { mesh: Object3D; target: Cover | 'cat' }[] = [];
		for (const cover of covers.live()) {
			// Not the ones still taking shape in the distance
			if (cover.mesh.visible && builtAt(eye.z - cover.z) > 0.3) {
				targets.push({ mesh: cover.mesh, target: cover });
			}
		}
		if (cat.settled) targets.push({ mesh: cat.hitbox, target: 'cat' });
		const [hit] = raycaster.intersectObjects(
			targets.map(({ mesh }) => mesh),
			false
		);
		// On touch screens allow a near miss: distant targets are smaller than a fingertip
		if (hit) return targets.find(({ mesh }) => mesh === hit.object)!.target;
		if (event.pointerType !== 'touch') return null;
		let best: Cover | 'cat' | null = null;
		let bestDistance = 28;
		targets.forEach(({ mesh, target }) => {
			mesh.getWorldPosition(worldPosition).project(camera);
			if (worldPosition.z > 1) return;
			const distance = Math.hypot(
				((worldPosition.x - pointer.x) * box.width) / 2,
				((worldPosition.y - pointer.y) * box.height) / 2
			);
			if (distance < bestDistance) {
				bestDistance = distance;
				best = target;
			}
		});
		return best;
	};

	const setHover = (target: Cover | 'cat' | null) => {
		if (hovered === target) return;
		hovered = target;
		canvas.toggleAttribute('data-hover', target !== null);
		requestFrame();
	};

	let press: { id: number; x: number; y: number; travel: number } | null = null;
	const endPress = () => {
		press = null;
		canvas.removeAttribute('data-dragging');
	};

	canvas.addEventListener('pointerdown', (event) => {
		if (!event.isPrimary || event.button !== 0) return;
		press = { id: event.pointerId, x: event.clientX, y: event.clientY, travel: 0 };
		canvas.setPointerCapture(event.pointerId);
	});

	canvas.addEventListener('pointermove', (event) => {
		if (!press || press.id !== event.pointerId) {
			if (event.pointerType === 'mouse') setHover(pick(event));
			return;
		}
		const dx = event.clientX - press.x;
		const dy = event.clientY - press.y;
		press.travel += Math.hypot(dx, dy);
		press.x = event.clientX;
		press.y = event.clientY;
		if (press.travel < CLICK_SLOP) return;
		setHover(null);
		canvas.setAttribute('data-dragging', '');
		leave();
		if (event.pointerType === 'mouse') {
			goal.yaw += dx * 0.0032;
			goal.pitch += dy * 0.0026;
		} else {
			// One finger does everything: sideways turns, up and down walks
			goal.yaw += dx * 0.0055;
			move(-dy * 0.016);
		}
		clampGoal();
		requestFrame();
	});

	canvas.addEventListener('pointerup', (event) => {
		if (!press || press.id !== event.pointerId) return;
		const clicked = press.travel < CLICK_SLOP;
		endPress();
		if (!clicked) return;
		const hit = pick(event);
		// `focus` goes to the copy under the pointer
		setHover(hit);
		const target = hit && hit !== 'cat' ? hit.index : hit;
		const sameCopy = !hit || hit === 'cat' || hit.lap === selectedLap;
		if (target !== selected || !sameCopy) onSelect(target);
		if (event.pointerType !== 'mouse') setHover(null); // a finger does not hover
	});
	canvas.addEventListener('pointercancel', endPress);
	canvas.addEventListener('pointerleave', () => setHover(null));

	canvas.addEventListener(
		'wheel',
		(event) => {
			if (event.ctrlKey) return; // browser zoom
			event.preventDefault();
			leave();
			// Firefox may report lines instead of pixels
			const pixels = event.deltaMode === 1 ? event.deltaY * 30 : event.deltaY;
			move(-MathUtils.clamp(pixels, -160, 160) * 0.008);
			requestFrame();
		},
		{ passive: false }
	);

	/* ---------- Keyboard (by physical key, so WASD works on every layout) ---------- */
	const KEYS: Record<string, string> = {
		KeyW: 'forward',
		ArrowUp: 'forward',
		KeyS: 'back',
		ArrowDown: 'back',
		KeyA: 'left',
		ArrowLeft: 'left',
		KeyD: 'right',
		ArrowRight: 'right'
	};

	window.addEventListener('keydown', (event) => {
		const key = KEYS[event.code];
		if (!active || !key || event.ctrlKey || event.metaKey || event.altKey) return;
		event.preventDefault();
		if (!keys.has(key)) {
			// Move right away, so that a quick tap between two frames still counts
			leave();
			if (key === 'forward' || key === 'back') move(key === 'forward' ? 0.2 : -0.2);
			else goal.yaw += key === 'left' ? 0.06 : -0.06;
		}
		keys.add(key);
		requestFrame();
	});
	// The cat is not listed anywhere: from the keyboard, walk up to it and press Enter
	window.addEventListener('keydown', (event) => {
		if (!active || event.code !== 'Enter' || document.activeElement?.closest('a, button')) return;
		const { x, z } = cat.group.position;
		if (selected !== null || !cat.settled || Math.hypot(eye.x - x, eye.z - z) > CAT_REACH) return;
		event.preventDefault();
		onSelect('cat');
	});
	window.addEventListener('keyup', (event) => keys.delete(KEYS[event.code]));
	window.addEventListener('blur', () => keys.clear());

	/* ---------- Life cycle ---------- */
	new ResizeObserver(resize).observe(canvas);
	document.addEventListener('visibilitychange', () => {
		last = 0;
		requestFrame();
	});
	window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', requestFrame);
	// The FX pause button toggles html[data-motion]
	new MutationObserver(requestFrame).observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-motion']
	});
	// The GPU can drop the context (graphics card switch, sleep) and give it back shortly after:
	// three.js restores its own resources, so give up only if nothing comes back
	let lostTimer: number | undefined;
	canvas.addEventListener('webglcontextlost', () => {
		window.clearTimeout(lostTimer);
		lostTimer = window.setTimeout(onLost, 4000);
	});
	canvas.addEventListener('webglcontextrestored', () => {
		window.clearTimeout(lostTimer);
		last = 0;
		requestFrame();
	});

	return {
		setActive(next) {
			active = next;
			last = 0;
			keys.clear();
			if (active) resize();
		},
		focus,
		closest: () => covers.closest(eye.z),
		catSpot: () => cat.spot
	};
};
