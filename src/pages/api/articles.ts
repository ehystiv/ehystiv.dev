import type { APIRoute } from 'astro';
import { isOwner } from '../../lib/auth';
import { saveArticle } from '../../lib/editor';

// Form data only: Astro rejects forms sent from other sites (security.checkOrigin)
export const POST: APIRoute = async ({ cookies, request }) => {
	const headers = { 'Cache-Control': 'private, no-store' };
	if (!isOwner(cookies)) return Response.json({ error: 'unauthorized' }, { status: 401, headers });

	const form = await request.formData().catch(() => null);
	const result = form ? await saveArticle(form) : { error: 'invalid' };
	return Response.json(result, { status: 'error' in result ? 400 : 200, headers });
};
