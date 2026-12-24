// Reads the volumes from the server-rendered list and gives each one a place on the shelves.

export type VolumeType = 'article' | 'link' | 'inspiration';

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
	/** World position of the cover and rotation around the vertical axis. */
	x: number;
	y: number;
	z: number;
	rotation: number;
}

export interface Sign {
	label: string;
	type: VolumeType;
	side: -1 | 1;
	z: number;
}

export interface Floorplan {
	volumes: Volume[];
	signs: Sign[];
	bays: number;
	/** Z of the far end of the shelves (they start at 0 and grow toward -Z). */
	end: number;
}

export const BAY = 3.4;
/** Distance of the shelf fronts from the middle of the aisle. */
export const SHELF_X = 2.1;
export const SHELF_DEPTH = 0.5;
export const BOARDS = [0.12, 1.1, 2.08, 3.06];
export const COVER_W = 0.68;
export const COVER_H = 0.9;

const MIN_BAYS = 5;
const COLUMNS = 3;
/** Shelves used in each bay: eye level first, then the one above. */
const ROWS = [1, 2];
const PER_BAY = COLUMNS * ROWS.length;
/** Covers are turned toward whoever walks in. */
const TURN = 0.6;

const text = (root: Element, selector: string) =>
	root.querySelector(selector)?.textContent?.trim().replace(/\s+/g, ' ') ?? '';

export const readFloorplan = (list: HTMLElement): Floorplan => {
	const volumes: Volume[] = [];
	const signs: Sign[] = [];
	const used = { left: 0, right: 0 };

	list.querySelectorAll<HTMLElement>('[data-shelf]').forEach((shelf) => {
		const sideName = shelf.dataset.side === 'right' ? 'right' : 'left';
		const side = sideName === 'left' ? -1 : 1;
		const firstBay = used[sideName];
		const items = [...shelf.querySelectorAll<HTMLElement>('[data-volume]')];

		signs.push({
			label: shelf.dataset.shelf ?? '',
			type: shelf.dataset.type as VolumeType,
			side,
			z: -firstBay * BAY
		});
		used[sideName] += Math.max(1, Math.ceil(items.length / PER_BAY));

		items.forEach((item, i) => {
			const slot = i % PER_BAY;
			const bay = firstBay + Math.floor(i / PER_BAY);
			const column = slot % COLUMNS;
			const row = ROWS[Math.floor(slot / COLUMNS)];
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
				x: side * (SHELF_X - 0.16),
				y: BOARDS[row] + COVER_H / 2 + 0.03,
				z: -(bay * BAY + ((column + 0.5) * BAY) / COLUMNS),
				rotation: -side * (Math.PI / 2 - TURN)
			});
		});
	});

	const bays = Math.max(MIN_BAYS, used.left, used.right);
	return { volumes, signs, bays, end: -bays * BAY };
};
