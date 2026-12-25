import type { APIRoute } from 'astro';
import { endSession, terminalPath } from '../../../lib/auth';

// POST only: Astro rejects forms sent from other sites (security.checkOrigin)
export const POST: APIRoute = ({ cookies, redirect, url }) => {
	endSession(cookies);
	return redirect(terminalPath(url.searchParams.get('lang') === 'en' ? 'en' : 'it'), 303);
};
