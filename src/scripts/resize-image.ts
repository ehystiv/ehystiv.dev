/** Longest side of the published images, in pixels. */
const MAX_SIDE = 1920;

/** Vercel refuses requests over 4.5 MB. */
const MAX_BYTES = 4_000_000;

/**
 * Smaller copy of a photo, ready to publish. Drawing it again also drops its metadata, such as
 * the place where it was taken. Throws when the browser can't read the file.
 */
export const resizeImage = async (file: File): Promise<Blob> => {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(bitmap.width * scale);
	canvas.height = Math.round(bitmap.height * scale);
	const context = canvas.getContext('2d')!;
	context.imageSmoothingQuality = 'high';
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();

	const encode = (type: string) =>
		new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
	// Safari can't write WebP and answers with a PNG: right for a PNG, too heavy for a photo
	let blob = await encode('image/webp');
	if (blob?.type !== 'image/webp' && file.type !== 'image/png') blob = await encode('image/jpeg');
	if (!blob || blob.size > MAX_BYTES) throw new Error('image too large');
	return blob;
};
