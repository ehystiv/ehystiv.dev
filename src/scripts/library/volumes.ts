// Reads the volumes from the server-rendered list and gives each one a place on the shelves.
// The aisle has no end: when a side has shown all its volumes, it starts over.

export type VolumeType = 'article' | 'link' | 'inspiration';

/** Rows of shelves: left wall, island in the middle of the aisle, right wall. */
export type Side = -1 | 0 | 1;

export interface Volume {
	id: string;
	type: VolumeType;
	kind: string;
	title: string;
	meta: string;
	text: string;
	href: string;
	action: string;
	lang: string;
	side: Side;
	/** World position of the cover, rotation around the vertical axis, then how much it leans back. */
	x: number;
	y: number;
	z: number;
	rotation: number;
	tilt: number;
}

export interface Sign {
	label: string;
	type: VolumeType;
	side: Side;
	z: number;
}

export interface Floorplan {
	volumes: Volume[];
	signs: Sign[];
	/** Length (meters) after which each side starts over. */
	periods: Record<Side, number>;
}

export const BAY = 3.4;
/** Distance of the shelf fronts from the middle of the aisle. */
export const SHELF_X = 2.6;
export const SHELF_DEPTH = 0.5;
export const BOARDS = [0.12, 1.1, 2.08, 3.06];
export const COVER_W = 0.68;
export const COVER_H = 0.9;
export const COLUMNS = 3;
/**
 * The island is low, so that the whole library stays in view: spines on both sides and, on top, pairs of
 * covers on reading stands, turned toward whoever walks in.
 */
export const ISLAND = { halfWidth: 0.74, base: 0.06, top: 0.6, tilt: 0.9 };

/** How far from the visitor the shelves exist: beyond this they have not taken shape yet. */
export const REACH = 24;

const MIN_BAYS = 5;
/** Shelves used in each bay: eye level first, then the one above. */
const ROWS = [1, 2];
const PER_BAY = COLUMNS * ROWS.length;
/** Covers are turned toward whoever walks in. */
const TURN = 0.6;

const text = (root: Element, selector: string) =>
	root.querySelector(selector)?.textContent?.trim().replace(/\s+/g, ' ') ?? '';

const SIDES: Record<string, Side> = { left: -1, center: 0, right: 1 };

const onWall = (side: -1 | 1, row: number) => ({
	x: side * (SHELF_X - 0.16),
	y: BOARDS[ROWS[row]] + COVER_H / 2 + 0.03,
	rotation: -side * (Math.PI / 2 - TURN),
	tilt: 0
});

const onIsland = (side: -1 | 1) => ({
	x: side * (COVER_W / 2 + 0.02),
	y: ISLAND.top + (COVER_H / 2) * Math.cos(ISLAND.tilt) + 0.05,
	rotation: 0,
	tilt: ISLAND.tilt
});

export const readFloorplan = (list: HTMLElement): Floorplan => {
	const volumes: Volume[] = [];
	const signs: Sign[] = [];
	const used: Record<Side, number> = { [-1]: 0, 0: 0, 1: 0 };

	list.querySelectorAll<HTMLElement>('[data-shelf]').forEach((shelf) => {
		const side = SIDES[shelf.dataset.side ?? ''] ?? -1;
		const firstBay = used[side];
		const items = [...shelf.querySelectorAll<HTMLElement>('[data-volume]')];

		signs.push({
			label: shelf.dataset.shelf ?? '',
			type: shelf.dataset.type as VolumeType,
			side,
			z: -firstBay * BAY
		});
		used[side] += Math.max(1, Math.ceil(items.length / PER_BAY));

		items.forEach((item, i) => {
			const slot = i % PER_BAY;
			const bay = firstBay + Math.floor(i / PER_BAY);
			// Walls: a row of covers, then the one above. Island: two by two
			const [column, row] =
				side === 0
					? [Math.floor(slot / 2), slot % 2]
					: [slot % COLUMNS, Math.floor(slot / COLUMNS)];
			const link = item.querySelector('a');
			volumes.push({
				id: item.id,
				type: shelf.dataset.type as VolumeType,
				kind: item.dataset.kind ?? '',
				title: text(item, '[data-title]') || text(item, 'a'),
				meta: text(item, '[data-meta]'),
				text: text(item, '[data-text]'),
				href: link?.href ?? '',
				action: item.dataset.action ?? '',
				lang: item.lang,
				side,
				...(side === 0 ? onIsland(row === 0 ? -1 : 1) : onWall(side, row)),
				z: -(bay * BAY + ((column + 0.5) * BAY) / COLUMNS)
			});
		});
	});

	const period = (bays: number) => Math.max(MIN_BAYS, bays) * BAY;
	return {
		volumes,
		signs,
		periods: { [-1]: period(used[-1]), 0: period(used[0]), 1: period(used[1]) }
	};
};

/** Repetitions of something placed at `z` that fall within reach of the visitor (none before the entrance). */
export const lapsAround = (z: number, period: number, eyeZ: number) => {
	const first = Math.max(0, Math.ceil((z - eyeZ - REACH) / period));
	const last = Math.floor((z - eyeZ + REACH) / period);
	return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);
};
