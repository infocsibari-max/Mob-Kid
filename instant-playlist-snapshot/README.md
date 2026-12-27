# Instant Playlist Snapshot

A small, beginner-friendly Node.js + Express web app that saves your current top 20 Spotify tracks into a new **private** playlist with one click.

- **Stack:** Node.js (18+), Express, `express-session`, `dotenv`, plain HTML/CSS/JS (no frontend framework).
- **Security:** OAuth 2.0 Authorization Code flow handled strictly on the server. Tokens stay in your server-side session, never leave the server, and refresh automatically when they expire.
- **Privacy:** No database and no listening history stored. Each playlist is a standalone one-off snapshot.

---

## 1. Spotify Developer Setup

1. Go to [https://developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and log in.
2. Click **Create app**.
3. Give the app a name and description.
4. Under **Redirect URIs**, add this exact URL and click **Add**:
   ```
   http://127.0.0.1:3000/callback
   ```
   > Spotify requires a loopback IP (`127.0.0.1`). `localhost` is **not** allowed.
5. Check **Web API** if prompted, then click **Save**.
6. Open your app's **Settings** page and copy your **Client ID** and **Client Secret**.

### Scopes Used
- `user-top-read` — reads your current top 20 tracks (`time_range=short_term`).
- `playlist-modify-private` — creates a new private playlist and adds those tracks to it.

---

## 2. Local Setup & Run

From inside the `instant-playlist-snapshot` folder:

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   - macOS / Linux: `cp .env.example .env`
   - Windows (PowerShell): `Copy-Item .env.example .env`
3. Open `.env` and fill in your credentials (never put `CLIENT_SECRET` in frontend code or commit `.env`):
   ```env
   CLIENT_ID=your_spotify_client_id
   CLIENT_SECRET=your_spotify_client_secret
   REDIRECT_URI=http://127.0.0.1:3000/callback
   SESSION_SECRET=a_long_random_string_of_your_choice
   PORT=3000
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open your browser at:
   ```
   http://127.0.0.1:3000
   ```
   Always open the app using `http://127.0.0.1:3000` (not `localhost:3000`) so the session cookie and redirect URI match.

---

## 3. How It Works

1. **Page 1 (Logged out):** Short intro and **Log in with Spotify** button.
2. **Page 2 (Logged in):** Fetches `GET /v1/me/top/tracks?time_range=short_term&limit=20`, displays unmodified album artwork, track name, artist names, and a direct Spotify link for each track.
3. **Create playlist:** Sends `POST /v1/me/playlists` (`public: false`) followed by `POST /v1/playlists/{id}/items` with the track URIs in the same order. The button is disabled while saving so double-clicks cannot create duplicate playlists.
4. **Success screen:** Shows an **Open in Spotify** link to the new playlist and a **Make another** button to return to your top tracks list.

---

## 4. Troubleshooting

### Redirect URI mismatch (`INVALID_CLIENT: Invalid redirect URI`)
- Make sure the Redirect URI in your Spotify Developer Dashboard matches `REDIRECT_URI` in `.env` **character for character**: `http://127.0.0.1:3000/callback`.
- Do not use `localhost` or add a trailing slash (`/`).
- Click **Save** at the bottom of the Spotify Dashboard Settings page after editing.

### Missing scopes (`403 Insufficient client scope`)
- If you previously authorized the app without `user-top-read` or `playlist-modify-private`, click **Log out** in the app header and click **Log in with Spotify** again so Spotify issues a fresh token with both scopes.

### User not added to a Personal / Development tier app (`403 User not registered in the Developer Dashboard`)
- Spotify apps in Development / Personal mode only allow accounts explicitly listed as users.
- Open your app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) → **Settings → User Management**, add the **full name** and **email address** of the Spotify account you are logging in with, and click **Add user**.

### Rate limiting (`429`)
- If Spotify returns `QUOTA_EXCEEDED`, the app pauses playlist creation and explains that it is temporarily unavailable.
- Otherwise, the app automatically waits for Spotify's `Retry-After` interval before re-enabling the button.

### Session expired (`401`)
- The server automatically tries to refresh your access token. If the refresh token is revoked or invalid, the app asks you to log in with Spotify again.
