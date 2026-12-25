import type { APIRoute } from 'astro';
import { callbackUrl, loginConfigured, startLogin, terminalPath } from '../../../lib/auth';

export const GET: APIRoute = ({ cookies, redirect, site, url }) => {
	const locale = url.searchParams.get('lang') === 'en' ? 'en' : 'it';
	if (!loginConfigured) return redirect(terminalPath(locale));
	return redirect(startLogin(cookies, callbackUrl(url, site), locale));
};
