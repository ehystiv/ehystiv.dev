import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import type { Volume } from './volumes';

const MONO = "'JetBrains Mono', ui-monospace, monospace";
const DISPLAY = "'Orbitron', 'JetBrains Mono', ui-monospace, monospace";

/** Canvas text does not trigger font loading: ask for the site fonts, but never wait too long. */
export const loadFonts = () =>
	Promise.race([
		Promise.all([
			document.fonts.load(`700 24px ${MONO}`),
			document.fonts.load(`800 40px ${DISPLAY}`)
		]).catch(() => undefined),
		new Promise((resolve) => setTimeout(resolve, 1500))
	]);

const toTexture = (canvas: HTMLCanvasElement) => {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	texture.minFilter = LinearMipmapLinearFilter;
	texture.anisotropy = 8;
	return texture;
};

const createCanvas = (width: number, height: number) => {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	return [canvas, canvas.getContext('2d') as CanvasRenderingContext2D] as const;
};

// Breaks the text into lines that fit, after spaces and hyphens (repository names are full of them),
// splitting words longer than a line
const wrap = (ctx: CanvasRenderingContext2D, value: string, width: number) => {
	const lines: string[] = [];
	let line = '';
	for (let word of value.split(/(?<=[ -])/)) {
		if (ctx.measureText((line + word).trimEnd()).width <= width) {
			line += word;
			continue;
		}
		if (line) lines.push(line.trimEnd());
		while (ctx.measureText(word).width > width) {
			let cut = word.length - 1;
			while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > width) cut--;
			lines.push(word.slice(0, cut));
			word = word.slice(cut);
		}
		line = word;
	}
	if (line) lines.push(line.trimEnd());
	return lines;
};

const clampLines = (lines: string[], max: number) =>
	lines.length <= max ? lines : [...lines.slice(0, max - 1), `${lines[max - 1].slice(0, -1)}…`];

/**
 * Front cover of a volume: colored bar, title, first line of the metadata.
 * `scale` below 1 saves memory on phones, where a cover never fills that many pixels.
 */
export const coverTexture = (volume: Volume, color: string, scale: number) => {
	const W = 512;
	const H = 678;
	const PAD = 36;
	const [canvas, ctx] = createCanvas(Math.round(W * scale), Math.round(H * scale));
	ctx.scale(scale, scale);

	ctx.fillStyle = '#0b0918';
	ctx.fillRect(0, 0, W, H);

	// Pixel pattern in the lower half, derived from the title so that every cover is different
	let seed = [...volume.id].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);
	const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
	const CELL = 22;
	ctx.fillStyle = color;
	for (let y = 0; y < 9; y++) {
		for (let x = 0; x < 10; x++) {
			// Mirrored columns read as an emblem rather than as noise
			if (random() > 0.42) continue;
			ctx.globalAlpha = 0.12 + random() * 0.38;
			const top = H - 92 - (y + 1) * CELL;
			ctx.fillRect(PAD + x * CELL, top, CELL - 4, CELL - 4);
			ctx.fillRect(W - PAD - (x + 1) * CELL + 4, top, CELL - 4, CELL - 4);
		}
	}
	ctx.globalAlpha = 1;

	// Not at full strength: the bloom would wash out the label
	ctx.globalAlpha = 0.8;
	ctx.fillRect(0, 0, W, 62);
	ctx.globalAlpha = 1;
	ctx.fillStyle = '#05040b';
	ctx.font = `700 28px ${MONO}`;
	ctx.textBaseline = 'middle';
	ctx.fillText(volume.kind.toUpperCase(), PAD, 33);

	ctx.textBaseline = 'alphabetic';
	ctx.fillStyle = '#d3e4ec';
	ctx.font = `800 46px ${DISPLAY}`;
	clampLines(wrap(ctx, volume.title.toUpperCase(), W - PAD * 2), 5).forEach((line, i) => {
		ctx.fillText(line, PAD, 134 + i * 56);
	});

	ctx.fillStyle = color;
	ctx.font = `700 26px ${MONO}`;
	ctx.fillText(volume.meta.split(' · ')[0], PAD, H - 40, W - PAD * 2);

	ctx.strokeStyle = color;
	ctx.lineWidth = 6;
	ctx.strokeRect(3, 3, W - 6, H - 6);
	return toTexture(canvas);
};

/** Neon sign hanging over a group of shelves. Returns the texture and its width/height ratio. */
export const signTexture = (label: string, color: string) => {
	const H = 128;
	const FONT = `800 64px ${DISPLAY}`;
	const [canvas, ctx] = createCanvas(16, H);
	ctx.font = FONT;
	const W = Math.ceil(ctx.measureText(label.toUpperCase()).width) + 72;
	canvas.width = W; // resets the context state
	ctx.font = FONT;
	ctx.textBaseline = 'middle';
	ctx.shadowColor = color;
	ctx.shadowBlur = 14;
	ctx.fillStyle = color;
	ctx.fillText(label.toUpperCase(), 36, H / 2 + 4);
	return { texture: toTexture(canvas), ratio: W / H };
};
