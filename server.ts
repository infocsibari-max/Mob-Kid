import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  deleteSpotifySession,
  getCallbackPath,
  getRedirectUri,
  getSpotifySession,
  isAllowedRequestOrigin,
  isLocalHttpAppUrl,
  renderOAuthCallbackHtml,
  saveSpotifySession,
  updateSpotifySessionTokens,
} from './server/oauthHelpers.ts';

const SPOTIFY_AUTHORIZE_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
const SPOTIFY_SCOPES = [
  'user-read-private',
  'user-read-email',
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing',
  'user-top-read',
].join(' ');

function getSpotifyCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env['SPOTIFY_CLIENT_ID']?.trim();
  const clientSecret = process.env['SPOTIFY_CLIENT_SECRET']?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

function getBasicAuthHeader(clientId: string, clientSecret: string): string {
  return `Basic ${Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64')}`;
}

async function getValidAccessToken(sessionId: string | undefined): Promise<string | null> {
  const session = getSpotifySession(sessionId);
  if (!session || !sessionId) return null;

  if (Date.now() < session.tokenExpiresAt) {
    return session.accessToken;
  }

  // Attempt token refresh if refreshToken is available
  const creds = getSpotifyCredentials();
  if (!session.refreshToken || !creds) {
    deleteSpotifySession(sessionId);
    return null;
  }

  try {
    const resp = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      headers: {
        Authorization: getBasicAuthHeader(creds.clientId, creds.clientSecret),
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: session.refreshToken,
      }),
    });
    if (!resp.ok) {
      deleteSpotifySession(sessionId);
      return null;
    }
    const data = (await resp.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
    };
    if (!data.access_token) {
      deleteSpotifySession(sessionId);
      return null;
    }
    updateSpotifySessionTokens(
      sessionId,
      data.access_token,
      data.refresh_token,
      data.expires_in ?? 3600
    );
    return data.access_token;
  } catch {
    return null;
  }
}

const app = express();
// Required behind AI Studio Nginx reverse proxy so Secure cookies work properly.
app.set('trust proxy', 1);
app.use(express.json());
app.use(cookieParser());

function getBaseCookieOptions() {
  const localHttp = isLocalHttpAppUrl();
  return {
    httpOnly: true,
    secure: !localHttp,
    sameSite: localHttp ? ('lax' as const) : ('none' as const),
    path: '/',
  };
}

function getStateCookieOptions() {
  const localHttp = isLocalHttpAppUrl();
  return {
    httpOnly: true,
    secure: !localHttp,
    sameSite: localHttp ? ('lax' as const) : ('none' as const),
    path: getCallbackPath(),
  };
}

// 1. Provide Spotify Authorization URL and bind state to browser cookie
app.get('/api/auth/url', (_req, res) => {
  const creds = getSpotifyCredentials();
  if (!creds) {
    res.status(400).json({
      configured: false,
      error: 'SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET non configurati in Settings > Secrets.',
    });
    return;
  }

  const { state, nonce, codeChallenge } = createOAuthState();
  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...getStateCookieOptions(),
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: creds.clientId,
    response_type: 'code',
    redirect_uri: getRedirectUri(),
    scope: SPOTIFY_SCOPES,
    state,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    show_dialog: 'true',
  });

  res.json({
    configured: true,
    url: `${SPOTIFY_AUTHORIZE_URL}?${params.toString()}`,
  });
});

// 2. OAuth Callback Handler (supports cloud /auth/callback and local /callback)
app.get(['/auth/callback', '/auth/callback/', '/callback', '/callback/'], async (req, res) => {
  const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, getStateCookieOptions());

  const codeVerifier = consumeOAuthState(state, stateNonce);
  if (error || !code || !codeVerifier) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'Stato OAuth non valido o scaduto.'));
    return;
  }

  const creds = getSpotifyCredentials();
  if (!creds) {
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Credenziali Spotify non configurate sul server.'));
    return;
  }

  try {
    const tokenResp = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      headers: {
        Authorization: getBasicAuthHeader(creds.clientId, creds.clientSecret),
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: getRedirectUri(),
        code_verifier: codeVerifier,
      }),
    });

    const tokenData = (await tokenResp.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      error?: string;
      error_description?: string;
    };

    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'Token exchange failed');
    }

    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSpotifySession(
      sessionId,
      tokenData.access_token,
      tokenData.refresh_token,
      tokenData.expires_in ?? 3600
    );

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...getBaseCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('Spotify OAuth callback error:', err);
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Errore nello scambio del token Spotify.'));
  }
});

// 3. Connection Status & Profile
app.get('/api/auth/status', async (req, res) => {
  const configured = Boolean(getSpotifyCredentials());
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const token = await getValidAccessToken(sid);

  if (!token) {
    res.json({ configured, connected: false, user: null });
    return;
  }

  try {
    const meResp = await fetch(`${SPOTIFY_API_BASE}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!meResp.ok) {
      res.json({ configured, connected: false, user: null });
      return;
    }
    const me = (await meResp.json()) as {
      display_name?: string;
      product?: string;
    };
    res.json({
      configured,
      connected: true,
      user: {
        displayName: me.display_name || 'Account Spotify',
        product: me.product || 'free',
      },
    });
  } catch {
    res.json({ configured, connected: true, user: null });
  }
});

// 4. Logout (CSRF Origin check enforced)
app.post('/api/auth/logout', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSpotifySession(sid);
  res.clearCookie(SESSION_COOKIE_NAME, getBaseCookieOptions());
  res.json({ ok: true });
});

// 5. Real Spotify Now Playing Proxy
app.get('/api/spotify/now-playing', async (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const token = await getValidAccessToken(sid);
  if (!token) {
    res.status(401).json({ connected: false, error: 'Non connesso a Spotify' });
    return;
  }

  try {
    const resp = await fetch(`${SPOTIFY_API_BASE}/me/player/currently-playing`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (resp.status === 204) {
      // No active track right now — check top tracks so real user library shows cleanly
      const topResp = await fetch(`${SPOTIFY_API_BASE}/me/top/tracks?limit=1`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (topResp.ok) {
        const topData = (await topResp.json()) as {
          items?: Array<{
            name: string;
            artists?: Array<{ name: string }>;
            album?: { images?: Array<{ url: string }> };
            duration_ms?: number;
            external_urls?: { spotify?: string };
          }>;
        };
        const first = topData.items?.[0];
        if (first) {
          res.json({
            connected: true,
            hasActiveDevice: false,
            isPlaying: false,
            title: first.name,
            artist: first.artists?.map((a) => a.name).join(', ') || 'Spotify',
            albumArt: first.album?.images?.[0]?.url || null,
            progressMs: 0,
            durationMs: first.duration_ms || 0,
            externalUrl: first.external_urls?.spotify || 'https://open.spotify.com',
          });
          return;
        }
      }

      res.json({
        connected: true,
        hasActiveDevice: false,
        isPlaying: false,
        title: 'Nessun brano attivo',
        artist: 'Apri Spotify su un dispositivo',
        albumArt: null,
        progressMs: 0,
        durationMs: 0,
        externalUrl: 'https://open.spotify.com',
      });
      return;
    }

    if (!resp.ok) {
      res.status(resp.status).json({ error: 'Errore lettura Spotify' });
      return;
    }

    const data = (await resp.json()) as {
      is_playing?: boolean;
      progress_ms?: number;
      item?: {
        name?: string;
        duration_ms?: number;
        artists?: Array<{ name: string }>;
        album?: { images?: Array<{ url: string }> };
        external_urls?: { spotify?: string };
      };
    };

    res.json({
      connected: true,
      hasActiveDevice: true,
      isPlaying: Boolean(data.is_playing),
      title: data.item?.name || 'Spotify',
      artist: data.item?.artists?.map((a) => a.name).join(', ') || '',
      albumArt: data.item?.album?.images?.[0]?.url || null,
      progressMs: data.progress_ms || 0,
      durationMs: data.item?.duration_ms || 0,
      externalUrl: data.item?.external_urls?.spotify || 'https://open.spotify.com',
    });
  } catch {
    res.status(500).json({ error: 'Errore comunicazione con Spotify' });
  }
});

// 6. Real Spotify Playback Controls (CSRF Origin check enforced)
app.post('/api/spotify/play-pause', async (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const token = await getValidAccessToken(sid);
  if (!token) {
    res.status(401).json({ error: 'Non connesso a Spotify' });
    return;
  }

  const shouldPlay = Boolean((req.body as { play?: boolean })?.play);
  const endpoint = shouldPlay ? '/me/player/play' : '/me/player/pause';

  try {
    const resp = await fetch(`${SPOTIFY_API_BASE}${endpoint}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.status === 204 || resp.ok) {
      res.json({ ok: true, isPlaying: shouldPlay });
      return;
    }
    if (resp.status === 404) {
      res.status(404).json({ error: 'Apri prima Spotify su un dispositivo attivo.' });
      return;
    }
    if (resp.status === 403) {
      res.status(403).json({ error: 'Il controllo remoto richiede Spotify Premium.' });
      return;
    }
    res.status(resp.status).json({ error: 'Comando non disponibile.' });
  } catch {
    res.status(500).json({ error: 'Errore controllo Spotify.' });
  }
});

app.post('/api/spotify/next', async (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const token = await getValidAccessToken(sid);
  if (!token) {
    res.status(401).json({ error: 'Non connesso a Spotify' });
    return;
  }
  try {
    const resp = await fetch(`${SPOTIFY_API_BASE}/me/player/next`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.status === 204 || resp.ok) {
      res.json({ ok: true });
      return;
    }
    res.status(resp.status).json({
      error:
        resp.status === 403
          ? 'Richiede Spotify Premium.'
          : 'Apri prima Spotify su un dispositivo attivo.',
    });
  } catch {
    res.status(500).json({ error: 'Errore skip brano.' });
  }
});

app.post('/api/spotify/previous', async (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const token = await getValidAccessToken(sid);
  if (!token) {
    res.status(401).json({ error: 'Non connesso a Spotify' });
    return;
  }
  try {
    const resp = await fetch(`${SPOTIFY_API_BASE}/me/player/previous`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (resp.status === 204 || resp.ok) {
      res.json({ ok: true });
      return;
    }
    res.status(resp.status).json({
      error:
        resp.status === 403
          ? 'Richiede Spotify Premium.'
          : 'Apri prima Spotify su un dispositivo attivo.',
    });
  } catch {
    res.status(500).json({ error: 'Errore brano precedente.' });
  }
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
