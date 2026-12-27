'use strict';

(function () {
  const viewLogin = document.getElementById('view-login');
  const viewTracks = document.getElementById('view-tracks');
  const viewSuccess = document.getElementById('view-success');
  const logoutBtn = document.getElementById('logout-btn');
  const statusBanner = document.getElementById('status-banner');
  const playlistForm = document.getElementById('playlist-form');
  const nameInput = document.getElementById('playlist-name');
  const descInput = document.getElementById('playlist-description');
  const createBtn = document.getElementById('create-btn');
  const emptyState = document.getElementById('empty-state');
  const trackList = document.getElementById('track-list');
  const successSummary = document.getElementById('success-summary');
  const openPlaylistLink = document.getElementById('open-playlist-link');
  const makeAnotherBtn = document.getElementById('make-another-btn');

  let currentTracks = [];
  let isSaving = false;
  let retryTimer = null;

  function showView(name) {
    viewLogin.classList.toggle('hidden', name !== 'login');
    viewTracks.classList.toggle('hidden', name !== 'tracks');
    viewSuccess.classList.toggle('hidden', name !== 'success');
    logoutBtn.classList.toggle('hidden', name === 'login');
  }

  function clearBanner() {
    statusBanner.textContent = '';
    statusBanner.classList.add('hidden');
  }

  function showBanner(message) {
    statusBanner.textContent = message;
    statusBanner.classList.remove('hidden');
  }

  function stopRetryTimer() {
    if (retryTimer) {
      window.clearInterval(retryTimer);
      retryTimer = null;
    }
  }

  function safeSpotifyUrl(url) {
    return typeof url === 'string' && url.startsWith('https://open.spotify.com/')
      ? url
      : 'https://open.spotify.com';
  }

  function startRateLimitCooldown(seconds) {
    stopRetryTimer();
    let remaining = Math.max(1, Number(seconds) || 5);
    createBtn.disabled = true;
    showBanner(`Spotify is rate limiting requests. Please wait ${remaining} seconds...`);
    retryTimer = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        stopRetryTimer();
        clearBanner();
        createBtn.disabled = currentTracks.length === 0 || isSaving;
        return;
      }
      showBanner(`Spotify is rate limiting requests. Please wait ${remaining} seconds...`);
    }, 1000);
  }

  function handleApiError(status, data) {
    if (status === 401) {
      showBanner((data && data.error) || 'Your session expired. Please log in with Spotify again.');
      showView('login');
      return;
    }
    if (status === 429 && data && data.code === 'QUOTA_EXCEEDED') {
      createBtn.disabled = true;
      showBanner('This app is temporarily unavailable because Spotify quota has been exceeded.');
      return;
    }
    if (status === 429 && data && data.retryAfter) {
      startRateLimitCooldown(data.retryAfter);
      return;
    }
    showBanner((data && data.error) || 'Something went wrong while talking to Spotify.');
  }

  function renderTracks(tracks) {
    trackList.textContent = '';
    currentTracks = Array.isArray(tracks) ? tracks : [];

    if (currentTracks.length === 0) {
      emptyState.classList.remove('hidden');
      createBtn.disabled = true;
      return;
    }

    emptyState.classList.add('hidden');
    createBtn.disabled = isSaving;

    currentTracks.forEach((track, index) => {
      const li = document.createElement('li');
      li.className = 'track-item';

      const idx = document.createElement('span');
      idx.className = 'track-index';
      idx.textContent = String(index + 1);
      li.appendChild(idx);

      if (track.albumImageUrl && track.albumImageUrl.startsWith('https://')) {
        const img = document.createElement('img');
        img.className = 'track-art';
        img.src = track.albumImageUrl;
        img.alt = `${track.name} album artwork`;
        img.loading = 'lazy';
        li.appendChild(img);
      }

      const meta = document.createElement('div');
      meta.className = 'track-meta';

      const title = document.createElement('div');
      title.className = 'track-title';
      title.textContent = track.name || 'Untitled track';
      meta.appendChild(title);

      const artist = document.createElement('div');
      artist.className = 'track-artist';
      artist.textContent = track.artists || '';
      meta.appendChild(artist);

      li.appendChild(meta);

      const link = document.createElement('a');
      link.className = 'track-link';
      link.href = safeSpotifyUrl(track.spotifyUrl);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open in Spotify';
      li.appendChild(link);

      trackList.appendChild(li);
    });
  }

  async function loadTopTracks() {
    clearBanner();
    createBtn.disabled = true;
    showView('tracks');

    try {
      const resp = await fetch('/api/top-tracks', { credentials: 'same-origin' });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        handleApiError(resp.status, data);
        return;
      }
      renderTracks(data.tracks || []);
    } catch {
      showBanner('Could not reach the local server. Make sure it is still running.');
    }
  }

  async function init() {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get('auth_error');
    if (authError) {
      showBanner(`Spotify login was not completed (${authError}). Please try again.`);
      window.history.replaceState({}, '', '/');
    }

    try {
      const resp = await fetch('/api/status', { credentials: 'same-origin' });
      const data = await resp.json();
      if (!data.configured) {
        showBanner('CLIENT_ID or CLIENT_SECRET is missing in .env. Follow README.md to finish setup.');
      }
      if (data.loggedIn) {
        await loadTopTracks();
      } else {
        showView('login');
      }
    } catch {
      showView('login');
      showBanner('Unable to check login status.');
    }
  }

  playlistForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSaving || currentTracks.length === 0) return;

    clearBanner();
    isSaving = true;
    createBtn.disabled = true;
    createBtn.textContent = 'Creating...';

    try {
      const resp = await fetch('/api/playlists', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInput.value.trim() || 'My Top Tracks',
          description: descInput.value.trim(),
          uris: currentTracks.map((t) => t.uri),
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        handleApiError(resp.status, data);
        return;
      }

      successSummary.textContent = `"${data.name}" was saved privately with ${data.trackCount} tracks.`;
      openPlaylistLink.href = safeSpotifyUrl(data.url);
      showView('success');
    } catch {
      showBanner('Could not create the playlist. Please check your connection and try again.');
    } finally {
      isSaving = false;
      createBtn.textContent = 'Create playlist';
      if (!retryTimer && currentTracks.length > 0) {
        createBtn.disabled = false;
      }
    }
  });

  makeAnotherBtn.addEventListener('click', () => {
    nameInput.value = 'My Top Tracks';
    descInput.value = 'My current favorites.';
    void loadTopTracks();
  });

  logoutBtn.addEventListener('click', async () => {
    stopRetryTimer();
    clearBanner();
    try {
      await fetch('/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {
      // Clear local UI state either way
    }
    currentTracks = [];
    trackList.textContent = '';
    showView('login');
  });

  void init();
})();
