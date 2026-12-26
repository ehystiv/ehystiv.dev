import type { APIRoute } from 'astro';
import { isOwner } from './auth';

/** Endpoint that runs `action` on the submitted form, only for the site owner. */
export const ownerAction =
	(action: (form: FormData) => Promise<object>): APIRoute =>
	async ({ cookies, request }) => {
		const headers = { 'Cache-Control': 'private, no-store' };
		if (!isOwner(cookies))
			return Response.json({ error: 'unauthorized' }, { status: 401, headers });

		const form = await request.formData().catch(() => null);
		const result = form ? await action(form) : { error: 'invalid' };
		return Response.json(result, { status: 'error' in result ? 400 : 200, headers });
	};
