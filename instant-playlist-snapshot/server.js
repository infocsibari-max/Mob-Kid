'use strict';

require('dotenv').config();
const crypto = require('crypto');
const path = require('path');
const express = require('express');
const session = require('express-session');

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ID = (process.env.CLIENT_ID || '').trim();
const CLIENT_SECRET = (process.env.CLIENT_SECRET || '').trim();
const REDIRECT_URI = (process.env.REDIRECT_URI || `http://127.0.0.1:${PORT}/callback`).trim();
const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

const SCOPES = 'user-top-read playlist-modify-private';
const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

const app = express();
app.disable('x-powered-by');
app.use(express.json());
app.use(
  session({
    name: 'ips.sid',
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // Loopback HTTP (http://127.0.0.1:3000) only
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);
app.use(express.static(path.join(__dirname, 'public')));

function basicAuthHeader() {
  return `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`, 'utf8').toString('base64')}`;
}

function getExpectedOrigin() {
  try {
    return new URL(REDIRECT_URI).origin;
  } catch {
    return `http://127.0.0.1:${PORT}`;
  }
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser CLI / direct same-origin requests without Origin header
  return origin === getExpectedOrigin();
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isSafeSpotifyUrl(url) {
  return typeof url === 'string' && url.startsWith('https://open.spotify.com/');
}

function clearTokens(req) {
  if (req.session) {
    delete req.session.tokens;
    delete req.session.oauthState;
  }
}

async function refreshAccessToken(req) {
  const tokens = req.session && req.session.tokens;
  if (!tokens || !tokens.refreshToken) {
    clearTokens(req);
    return null;
  }

  const resp = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: basicAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: tokens.refreshToken,
    }),
  });

  if (!resp.ok) {
    clearTokens(req);
    return null;
  }

  const data = await resp.json();
  if (!data.access_token) {
    clearTokens(req);
    return null;
  }

  req.session.tokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || tokens.refreshToken,
    expiresAt: Date.now() + Math.max(60, (data.expires_in || 3600) - 60) * 1000,
  };
  return data.access_token;
}

async function getValidAccessToken(req) {
  const tokens = req.session && req.session.tokens;
  if (!tokens || !tokens.accessToken) return null;
  if (Date.now() < tokens.expiresAt) return tokens.accessToken;
  return refreshAccessToken(req);
}

/**
 * Wraps fetch to Spotify Web API with automatic 401 refresh-retry (once)
 * and structured handling for 429 (QUOTA_EXCEEDED vs Retry-After).
 */
async function spotifyFetch(req, apiPath, options = {}, allowRetry = true) {
  const token = await getValidAccessToken(req);
  if (!token) {
    return { status: 401, error: 'Please log in with Spotify again.', code: 'AUTH_REQUIRED' };
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  const resp = await fetch(`${SPOTIFY_API_BASE}${apiPath}`, {
    ...options,
    headers,
  });

  if (resp.status === 401 && allowRetry) {
    const refreshed = await refreshAccessToken(req);
    if (refreshed) {
      return spotifyFetch(req, apiPath, options, false);
    }
    clearTokens(req);
    return {
      status: 401,
      error: 'Your Spotify session expired. Please log in again.',
      code: 'AUTH_REQUIRED',
    };
  }

  if (resp.status === 429) {
    let body = null;
    try {
      body = await resp.json();
    } catch {
      body = null;
    }
    const reason = (body && (body.reason || (body.error && body.error.reason))) || '';
    if (reason === 'QUOTA_EXCEEDED') {
      return {
        status: 429,
        code: 'QUOTA_EXCEEDED',
        error: 'This app is temporarily unavailable because Spotify quota was exceeded.',
      };
    }
    const retryAfter = Number(resp.headers.get('Retry-After')) || 5;
    return {
      status: 429,
      code: 'RATE_LIMITED',
      retryAfter,
      error: `Spotify is rate limiting requests. Please wait ${retryAfter} seconds and try again.`,
    };
  }

  if (!resp.ok) {
    let errBody = null;
    try {
      errBody = await resp.json();
    } catch {
      errBody = null;
    }
    const message =
      (errBody && errBody.error && errBody.error.message) ||
      `Spotify request failed (${resp.status}).`;
    return { status: resp.status, error: message, code: 'SPOTIFY_ERROR' };
  }

  if (resp.status === 204) {
    return { status: 204, data: null };
  }

  const data = await resp.json();
  return { status: resp.status, data };
}

function sendApiError(res, result) {
  const payload = { error: result.error, code: result.code };
  if (result.retryAfter) payload.retryAfter = result.retryAfter;
  res.status(result.status || 500).json(payload);
}

// --- Auth routes ---

app.get('/login', (req, res) => {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    res
      .status(500)
      .type('text')
      .send('Missing CLIENT_ID or CLIENT_SECRET in .env. See README.md for setup instructions.');
    return;
  }

  const state = crypto.randomBytes(32).toString('hex');
  req.session.oauthState = state;

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    state,
    show_dialog: 'true',
  });

  req.session.save(() => {
    res.redirect(`${SPOTIFY_AUTH_URL}?${params.toString()}`);
  });
});

app.get('/callback', async (req, res) => {
  const error = typeof req.query.error === 'string' ? req.query.error : '';
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const expectedState = req.session.oauthState || '';
  delete req.session.oauthState; // Single-use CSRF state

  if (error) {
    res.redirect(`/?auth_error=${encodeURIComponent(error)}`);
    return;
  }

  if (!code || !expectedState || !safeEqual(state, expectedState)) {
    res.redirect('/?auth_error=invalid_state');
    return;
  }

  try {
    const tokenResp = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      headers: {
        Authorization: basicAuthHeader(),
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    const tokenData = await tokenResp.json();
    if (!tokenResp.ok || !tokenData.access_token) {
      res.redirect('/?auth_error=token_exchange_failed');
      return;
    }

    req.session.regenerate((regenErr) => {
      if (regenErr) {
        res.redirect('/?auth_error=session_error');
        return;
      }
      req.session.tokens = {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || null,
        expiresAt: Date.now() + Math.max(60, (tokenData.expires_in || 3600) - 60) * 1000,
      };
      req.session.save(() => {
        res.redirect('/');
      });
    });
  } catch {
    res.redirect('/?auth_error=server_error');
  }
});

app.post('/logout', (req, res) => {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Forbidden origin.' });
    return;
  }
  req.session.destroy(() => {
    res.clearCookie('ips.sid');
    res.json({ ok: true });
  });
});

// --- API routes ---

app.get('/api/status', (req, res) => {
  const configured = Boolean(CLIENT_ID && CLIENT_SECRET);
  const loggedIn = Boolean(req.session && req.session.tokens && req.session.tokens.accessToken);
  res.json({ configured, loggedIn });
});

app.get('/api/top-tracks', async (req, res) => {
  try {
    const result = await spotifyFetch(req, '/me/top/tracks?time_range=short_term&limit=20');
    if (result.error) {
      sendApiError(res, result);
      return;
    }

    const items = Array.isArray(result.data && result.data.items) ? result.data.items : [];
    const tracks = items.map((track) => {
      const images = track.album && Array.isArray(track.album.images) ? track.album.images : [];
      // Pick the smallest clear thumbnail (>=64px) without modifying it
      const image = images.find((img) => img.width && img.width <= 300) || images[0] || null;
      const spotifyUrl =
        track.external_urls && isSafeSpotifyUrl(track.external_urls.spotify)
          ? track.external_urls.spotify
          : 'https://open.spotify.com';

      return {
        uri: track.uri,
        name: track.name || 'Untitled track',
        artists: Array.isArray(track.artists)
          ? track.artists.map((a) => a.name).filter(Boolean).join(', ')
          : '',
        albumImageUrl: image && typeof image.url === 'string' ? image.url : '',
        albumImageWidth: image && Number.isFinite(image.width) ? image.width : 64,
        albumImageHeight: image && Number.isFinite(image.height) ? image.height : 64,
        spotifyUrl,
      };
    });

    res.json({ tracks });
  } catch {
    res.status(500).json({ error: 'Unable to fetch top tracks from Spotify right now.' });
  }
});

app.post('/api/playlists', async (req, res) => {
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ error: 'Forbidden origin.' });
    return;
  }

  const rawName = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const rawDescription =
    typeof req.body.description === 'string' ? req.body.description.trim() : '';
  const rawUris = Array.isArray(req.body.uris) ? req.body.uris : [];

  const name = (rawName || 'My Top Tracks').slice(0, 100);
  const description = rawDescription.slice(0, 300);
  const uris = rawUris
    .filter((u) => typeof u === 'string' && /^spotify:track:[A-Za-z0-9]+$/.test(u))
    .slice(0, 20);

  if (uris.length === 0) {
    res.status(400).json({ error: 'No tracks available to add to a playlist.' });
    return;
  }

  try {
    // 1. Create a private playlist for the current user
    const createResult = await spotifyFetch(req, '/me/playlists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        description,
        public: false,
      }),
    });

    if (createResult.error) {
      sendApiError(res, createResult);
      return;
    }

    const playlist = createResult.data;
    const playlistId = playlist && typeof playlist.id === 'string' ? playlist.id : '';
    if (!playlistId || !/^[A-Za-z0-9]+$/.test(playlistId)) {
      res.status(502).json({ error: 'Spotify did not return a valid playlist ID.' });
      return;
    }

    // 2. Add tracks in the exact same order
    const addResult = await spotifyFetch(req, `/playlists/${encodeURIComponent(playlistId)}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uris }),
    });

    if (addResult.error) {
      sendApiError(res, addResult);
      return;
    }

    const playlistUrl =
      playlist.external_urls && isSafeSpotifyUrl(playlist.external_urls.spotify)
        ? playlist.external_urls.spotify
        : `https://open.spotify.com/playlist/${playlistId}`;

    res.status(201).json({
      id: playlistId,
      name: playlist.name || name,
      url: playlistUrl,
      trackCount: uris.length,
    });
  } catch {
    res.status(500).json({ error: 'Unable to create playlist right now.' });
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Instant Playlist Snapshot running at http://127.0.0.1:${PORT}`);
  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.warn('Warning: CLIENT_ID or CLIENT_SECRET is missing in .env');
  }
});
