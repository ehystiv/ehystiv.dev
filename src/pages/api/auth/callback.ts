import type { APIRoute } from 'astro';
import { callbackUrl, finishLogin, terminalPath } from '../../../lib/auth';

export const GET: APIRoute = async ({ cookies, redirect, site, url }) => {
	const { locale, error } = await finishLogin(cookies, url.searchParams, callbackUrl(url, site));
	return redirect(`${terminalPath(locale)}${error ? `?error=${error}` : ''}`);
};
