// The volumes that can be opened. The library is endless and can hold hundreds of them, so covers exist
// only around the visitor: they are created ahead and freed behind, together with their textures.
import { BoxGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, type Texture } from 'three';
import { coverTexture } from './textures';
import { COVER_H, COVER_W, lapsAround, REACH, type Floorplan, type Volume } from './volumes';
import { colorOf, type Palette } from './world';

export interface Cover {
	/** Position in `plan.volumes`. */
	index: number;
	volume: Volume;
	/** How many times the shelves of this side have started over before this copy. */
	lap: number;
	z: number;
	/** Materials: edges, front face. */
	mesh: Mesh<BoxGeometry, [MeshBasicMaterial, MeshBasicMaterial]>;
	/** 0 at rest, 1 when hovered or selected; eased by the caller. */
	glow: number;
	detail: 'none' | 'low' | 'high';
}

export interface Covers {
	group: Group;
	live: () => Iterable<Cover>;
	/** Creates and frees covers for the position of the visitor. `all`: don't spread the work over frames. */
	update: (eyeZ: number, all: boolean) => void;
	/** Copy of a volume closest to the visitor. */
	nearest: (index: number, eyeZ: number) => { lap: number; z: number };
	/** Index of the volume closest to the visitor. */
	closest: (eyeZ: number) => number;
}

/** Distances (meters) at which a cover gets the sharp texture and goes back to the small one. */
const SHARP_IN = 8;
const SHARP_OUT = 11;
const LOW_SCALE = 0.25;
/** Textures drawn per frame while moving: more would make the walk stutter. */
const PER_FRAME = 3;

export const createCovers = (plan: Floorplan, palette: Palette, small: boolean): Covers => {
	const group = new Group();
	const geometry = new BoxGeometry(COVER_W, COVER_H, 0.06);
	// Two parts to draw instead of six: the edges and the front face (the back is against the shelf)
	geometry.clearGroups();
	geometry.addGroup(0, 24, 0);
	geometry.addGroup(24, 6, 1);
	const live = new Map<string, Cover>();
	const sharpScale = small ? 0.75 : 1;

	const create = (index: number, lap: number, z: number): Cover => {
		const volume = plan.volumes[index];
		const materials: Cover['mesh']['material'] = [new MeshBasicMaterial(), new MeshBasicMaterial()];
		const mesh = new Mesh(geometry, materials);
		mesh.position.set(volume.x, volume.y, z);
		mesh.rotation.set(-volume.tilt, volume.rotation, 0, 'YXZ');
		mesh.visible = false; // until its texture is drawn
		group.add(mesh);
		return { index, volume, lap, z, mesh, glow: 0, detail: 'none' };
	};

	const setTexture = ({ mesh }: Cover, texture: Texture | null) => {
		const [, face] = mesh.material;
		face.map?.dispose();
		// A material without a map uses another shader program
		if (!face.map !== !texture) face.needsUpdate = true;
		face.map = texture;
	};

	const draw = (cover: Cover, detail: 'low' | 'high') => {
		const { volume, mesh } = cover;
		const scale = detail === 'high' ? sharpScale : LOW_SCALE;
		setTexture(cover, coverTexture(volume, colorOf(volume.type, palette), scale));
		cover.detail = detail;
		mesh.visible = true;
	};

	const free = (cover: Cover) => {
		setTexture(cover, null);
		cover.mesh.material.forEach((material) => material.dispose());
		group.remove(cover.mesh);
	};

	const nearest: Covers['nearest'] = (index, eyeZ) => {
		const { side, z } = plan.volumes[index];
		const period = plan.periods[side];
		const lap = Math.max(0, Math.round((z - eyeZ) / period));
		return { lap, z: z - lap * period };
	};

	return {
		group,
		live: () => live.values(),
		update(eyeZ, all) {
			const wanted = new Set<string>();
			plan.volumes.forEach((volume, index) => {
				const period = plan.periods[volume.side];
				for (const lap of lapsAround(volume.z, period, eyeZ)) {
					const key = `${index}:${lap}`;
					wanted.add(key);
					if (!live.has(key)) live.set(key, create(index, lap, volume.z - lap * period));
				}
			});
			for (const [key, cover] of live) {
				if (wanted.has(key)) continue;
				free(cover);
				live.delete(key);
			}

			const pending: { cover: Cover; detail: 'low' | 'high'; distance: number }[] = [];
			for (const cover of live.values()) {
				const distance = Math.abs(cover.z - eyeZ);
				const limit = cover.detail === 'high' ? SHARP_OUT : SHARP_IN;
				const detail = distance < limit ? 'high' : 'low';
				if (detail !== cover.detail) pending.push({ cover, detail, distance });
			}
			pending
				.sort((a, b) => a.distance - b.distance)
				.slice(0, all ? undefined : PER_FRAME)
				.forEach(({ cover, detail }) => draw(cover, detail));
		},
		nearest,
		closest(eyeZ) {
			const distances = plan.volumes.map((_, index) => Math.abs(nearest(index, eyeZ).z - eyeZ));
			return distances.indexOf(Math.min(...distances));
		}
	};
};

/** 1 where the shelves are complete, 0 where they have not taken shape yet. */
export const builtAt = (distance: number) =>
	1 - MathUtils.smoothstep(Math.abs(distance), REACH - 9, REACH - 1);
