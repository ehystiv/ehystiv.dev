// Login of the private pages: GitHub OAuth, open to one account only. No database: the session is
// a signed cookie. Pages that use it must be excluded from ISR in astro.config.mjs.
import type { AstroCookies } from 'astro';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Locale } from '../i18n/translations';

/** GitHub user id of `ehystiv`: unlike the username, it never changes hands. */
const OWNER_ID = 28261350;

const SESSION_COOKIE = 'terminal-session';
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const FLOW_COOKIE = 'terminal-login';
const FLOW_SECONDS = 60 * 10;

const clientId = import.meta.env.GITHUB_OAUTH_CLIENT_ID as string | undefined;
const clientSecret = import.meta.env.GITHUB_OAUTH_CLIENT_SECRET as string | undefined;

export const loginConfigured = Boolean(clientId && clientSecret);

const cookieOptions = {
	path: '/',
	httpOnly: true,
	sameSite: 'lax',
	secure: import.meta.env.PROD
} as const;

export const terminalPath = (locale: Locale) => (locale === 'it' ? '/terminal' : '/en/terminal');

const safeEqual = (a: string, b: string) => {
	const [x, y] = [Buffer.from(a), Buffer.from(b)];
	return x.length === y.length && timingSafeEqual(x, y);
};

/** Signed with the OAuth secret: replacing that secret on GitHub ends every session. */
const sign = (expires: string, secret: string) =>
	createHmac('sha256', secret).update(`session:${OWNER_ID}:${expires}`).digest('base64url');

export const isOwner = (cookies: AstroCookies): boolean => {
	const [expires, signature] = cookies.get(SESSION_COOKIE)?.value.split('.') ?? [];
	if (!clientSecret || !expires || !signature) return false;
	return safeEqual(signature, sign(expires, clientSecret)) && Number(expires) > Date.now();
};

export const endSession = (cookies: AstroCookies) => cookies.delete(SESSION_COOKIE, cookieOptions);

/** Remembers this login attempt in a cookie and returns the GitHub page to open. */
export const startLogin = (cookies: AstroCookies, redirectUri: string, locale: Locale): string => {
	if (!clientId) throw new Error('GITHUB_OAUTH_CLIENT_ID not found in environment variables');
	const state = randomBytes(32).toString('base64url');
	const verifier = randomBytes(32).toString('base64url');
	cookies.set(FLOW_COOKIE, [state, verifier, locale].join('.'), {
		...cookieOptions,
		maxAge: FLOW_SECONDS
	});
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		state,
		code_challenge: createHash('sha256').update(verifier).digest('base64url'),
		code_challenge_method: 'S256',
		allow_signup: 'false'
	});
	return `https://github.com/login/oauth/authorize?${params}`;
};

/** The access token is used once, to read who signed in, and never stored. */
const fetchUserId = async (code: string, verifier: string, redirectUri: string) => {
	const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
		method: 'POST',
		headers: { Accept: 'application/json' },
		body: new URLSearchParams({
			client_id: clientId ?? '',
			client_secret: clientSecret ?? '',
			code,
			redirect_uri: redirectUri,
			code_verifier: verifier
		}),
		signal: AbortSignal.timeout(8000)
	});
	const { access_token: token, error } = (await tokenResponse.json()) as {
		access_token?: string;
		error?: string;
	};
	if (!token) throw new Error(`token: ${error ?? tokenResponse.status}`);

	const userResponse = await fetch('https://api.github.com/user', {
		headers: { 'User-Agent': 'ehystiv.dev', Authorization: `Bearer ${token}` },
		signal: AbortSignal.timeout(8000)
	});
	if (!userResponse.ok) throw new Error(`user: ${userResponse.status}`);
	return ((await userResponse.json()) as { id: number }).id;
};

/** Handles the return from GitHub: opens the session if the account is the owner's. */
export const finishLogin = async (
	cookies: AstroCookies,
	params: URLSearchParams,
	redirectUri: string
): Promise<{ locale: Locale; error?: 'denied' | 'failed' }> => {
	const [state, verifier, savedLocale] = cookies.get(FLOW_COOKIE)?.value.split('.') ?? [];
	cookies.delete(FLOW_COOKIE, cookieOptions);
	const locale: Locale = savedLocale === 'en' ? 'en' : 'it';

	const code = params.get('code');
	if (!clientSecret || !code || !state || !verifier) return { locale, error: 'failed' };
	if (!safeEqual(params.get('state') ?? '', state)) return { locale, error: 'failed' };

	try {
		if ((await fetchUserId(code, verifier, redirectUri)) !== OWNER_ID) {
			return { locale, error: 'denied' };
		}
	} catch (error) {
		console.error('Error signing in with GitHub:', error);
		return { locale, error: 'failed' };
	}

	const expires = String(Date.now() + SESSION_SECONDS * 1000);
	cookies.set(SESSION_COOKIE, `${expires}.${sign(expires, clientSecret)}`, {
		...cookieOptions,
		maxAge: SESSION_SECONDS
	});
	return { locale };
};

/** Must be the callback URL registered on GitHub, so in production it doesn't depend on the host. */
export const callbackUrl = (url: URL, site: URL | undefined) =>
	new URL('/api/auth/callback', import.meta.env.PROD && site ? site : url).href;
