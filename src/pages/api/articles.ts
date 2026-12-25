import type { APIRoute } from 'astro';
import { isOwner } from '../../lib/auth';
import { deleteArticle, saveArticle } from '../../lib/editor';

const handle =
	(action: typeof saveArticle | typeof deleteArticle): APIRoute =>
	async ({ cookies, request }) => {
		const headers = { 'Cache-Control': 'private, no-store' };
		if (!isOwner(cookies))
			return Response.json({ error: 'unauthorized' }, { status: 401, headers });

		const form = await request.formData().catch(() => null);
		const result = form ? await action(form) : { error: 'invalid' };
		return Response.json(result, { status: 'error' in result ? 400 : 200, headers });
	};

// Form data only: Astro rejects forms sent from other sites (security.checkOrigin)
export const POST = handle(saveArticle);
export const DELETE = handle(deleteArticle);
