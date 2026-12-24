// Small sculpting kit: soft shapes are blended in a distance field, then turned into a smooth mesh
// (surface nets). Lets the library have organic models without downloading any.
import { BufferAttribute, BufferGeometry } from 'three';

type Vec = readonly [number, number, number];
/** Signed distance from a surface: negative inside. */
export type Field = (x: number, y: number, z: number) => number;

// Much faster than Math.hypot, and the fields are sampled many thousands of times
const length = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);

/** Ellipsoid, optionally turned around the Z axis. */
export const blob = ([cx, cy, cz]: Vec, [rx, ry, rz]: Vec, turn = 0): Field => {
	const cos = Math.cos(turn);
	const sin = Math.sin(turn);
	return (x, y, z) => {
		const px = (x - cx) * cos + (y - cy) * sin;
		const py = (y - cy) * cos - (x - cx) * sin;
		const pz = z - cz;
		const k0 = length(px / rx, py / ry, pz / rz);
		const k1 = length(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
		return k1 === 0 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
	};
};

/** Limb: a rounded segment going from radius `ra` to radius `rb`. */
export const limb = ([ax, ay, az]: Vec, [bx, by, bz]: Vec, ra: number, rb: number): Field => {
	const [dx, dy, dz] = [bx - ax, by - ay, bz - az];
	const length2 = dx * dx + dy * dy + dz * dz;
	return (x, y, z) => {
		const along = ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / length2;
		const t = Math.min(1, Math.max(0, along));
		return length(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - ra - (rb - ra) * t;
	};
};

/** Mirrors a field across the plane Z = 0 (or X = 0). */
export const mirrorZ =
	(field: Field): Field =>
	(x, y, z) =>
		field(x, y, Math.abs(z));
export const mirrorX =
	(field: Field): Field =>
	(x, y, z) =>
		field(Math.abs(x), y, z);

const smoothMin = (a: number, b: number, k: number) => {
	const h = Math.max(k - Math.abs(a - b), 0) / k;
	return Math.min(a, b) - (h * h * k) / 4;
};

/** Merges fields; `softness` is the size of the fillet between them. */
export const blend =
	(softness: number, ...fields: Field[]): Field =>
	(x, y, z) => {
		let sum = fields[0](x, y, z);
		for (let i = 1; i < fields.length; i++) sum = smoothMin(sum, fields[i](x, y, z), softness);
		return sum;
	};

/** Presses a dent into a field. */
export const carve =
	(softness: number, base: Field, hole: Field): Field =>
	(x, y, z) =>
		-smoothMin(-base(x, y, z), hole(x, y, z), softness);

const BLOCK = 4;

/** Turns the surface of a field into a mesh; `cell` is the size of the details. */
export const sculpt = (field: Field, min: Vec, max: Vec, cell: number): BufferGeometry => {
	const [nx, ny, nz] = min.map((low, i) => Math.ceil((max[i] - low) / cell) + 1);
	const index = (i: number, j: number, k: number) => i + nx * (j + ny * k);
	const sample = (i: number, j: number, k: number) =>
		field(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);

	// Sample block by block: far from the surface one value is enough for the whole block
	const values = new Float32Array(nx * ny * nz);
	const far = BLOCK * cell * 1.8;
	for (let bk = 0; bk < nz; bk += BLOCK)
		for (let bj = 0; bj < ny; bj += BLOCK)
			for (let bi = 0; bi < nx; bi += BLOCK) {
				const middle = sample(bi + BLOCK / 2, bj + BLOCK / 2, bk + BLOCK / 2);
				const empty = Math.abs(middle) > far;
				for (let k = bk; k < Math.min(bk + BLOCK, nz); k++)
					for (let j = bj; j < Math.min(bj + BLOCK, ny); j++)
						for (let i = bi; i < Math.min(bi + BLOCK, nx); i++)
							values[index(i, j, k)] = empty ? middle : sample(i, j, k);
			}

	// One vertex in each cell crossed by the surface, in the middle of the crossings
	const positions: number[] = [];
	const normals: number[] = [];
	const vertices = new Int32Array(nx * ny * nz).fill(-1);
	for (let k = 0; k < nz - 1; k++)
		for (let j = 0; j < ny - 1; j++)
			for (let i = 0; i < nx - 1; i++) {
				if (Math.abs(values[index(i, j, k)]) > cell * 3) continue;
				const sum = [0, 0, 0];
				let crossings = 0;
				for (let a = 0; a < 8; a++) {
					const from = [a & 1, (a >> 1) & 1, a >> 2];
					const va = values[index(i + from[0], j + from[1], k + from[2])];
					for (let axis = 0; axis < 3; axis++) {
						if (from[axis]) continue;
						const to = [...from];
						to[axis] = 1;
						const vb = values[index(i + to[0], j + to[1], k + to[2])];
						if (va < 0 === vb < 0) continue;
						const t = va / (va - vb);
						for (let c = 0; c < 3; c++) sum[c] += from[c] + (to[c] - from[c]) * t;
						crossings++;
					}
				}
				if (!crossings) continue;
				const x = min[0] + (i + sum[0] / crossings) * cell;
				const y = min[1] + (j + sum[1] / crossings) * cell;
				const z = min[2] + (k + sum[2] / crossings) * cell;
				vertices[index(i, j, k)] = positions.length / 3;
				positions.push(x, y, z);
				const e = cell * 0.5;
				const gx = field(x + e, y, z) - field(x - e, y, z);
				const gy = field(x, y + e, z) - field(x, y - e, z);
				const gz = field(x, y, z + e) - field(x, y, z - e);
				const size = length(gx, gy, gz) || 1;
				normals.push(gx / size, gy / size, gz / size);
			}

	// A quad around each grid edge crossed by the surface
	const faces: number[] = [];
	const stride = [1, nx, nx * ny];
	for (let k = 1; k < nz - 1; k++)
		for (let j = 1; j < ny - 1; j++)
			for (let i = 1; i < nx - 1; i++) {
				const here = index(i, j, k);
				for (let axis = 0; axis < 3; axis++) {
					const inside = values[here] < 0;
					if (inside === values[here + stride[axis]] < 0) continue;
					const u = stride[(axis + 1) % 3];
					const v = stride[(axis + 2) % 3];
					const [a, b, c, d] = [here - u - v, here - v, here, here - u].map((n) => vertices[n]);
					if (inside) faces.push(a, b, c, a, c, d);
					else faces.push(a, c, b, a, d, c);
				}
			}

	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
	geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
	geometry.setIndex(faces);
	return geometry;
};
