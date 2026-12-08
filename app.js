const audio = document.querySelector('#audioPlayer');
const state = { queue: [], index: -1, library: [], stems: [], searchTimer: null, toastTimer: null };
const $ = (selector) => document.querySelector(selector);
const escapeText = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('visible');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => node.classList.remove('visible'), 2800);
}
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
function setView(name) {
  document.querySelectorAll('.view').forEach((view) => {
    const active = view.id === `${name}View`;
    view.classList.toggle('active-view', active);
    view.classList.toggle('hidden-view', !active);
  });
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === name));
}
function setNowPlaying(track) {
  $('#nowTitle').textContent = track.title;
  $('#nowArtist').textContent = track.artist;
  $('#nowArt').innerHTML = track.artwork ? `<img src="${escapeText(track.artwork)}" alt="">` : '<span>♫</span>';
  $('#mainPlayButton').textContent = 'Ⅱ';
  $('#likeButton').classList.remove('liked');
  $('#likeButton').textContent = '♡';
}
function playTrack(track, queue = [track]) {
  state.queue = queue;
  state.index = Math.max(0, queue.indexOf(track));
  audio.src = track.url;
  setNowPlaying(track);
  audio.play().then(() => $('#mainPlayButton').textContent = 'Ⅱ').catch(() => {
    $('#mainPlayButton').textContent = '▶';
    toast('No se pudo reproducir este audio. Intenta de nuevo.');
  });
}
function togglePlayback() {
  if (!audio.src) { toast('Busca una canción o agrega un archivo para empezar.'); return; }
  if (audio.paused) audio.play().then(() => $('#mainPlayButton').textContent = 'Ⅱ').catch(() => toast('No se pudo iniciar la reproducción.'));
  else audio.pause();
}
function renderResults(tracks) {
  const grid = $('#resultsGrid');
  grid.replaceChildren();
  tracks.forEach((track, index) => {
    const card = document.createElement('article');
    card.className = 'track-card';
    const image = document.createElement('img');
    image.className = 'cover-art'; image.src = track.artwork || ''; image.alt = `Portada de ${track.album}`; image.loading = 'lazy';
    const play = document.createElement('button'); play.className = 'cover-play'; play.textContent = '▶'; play.setAttribute('aria-label', `Reproducir ${track.title}`);
    play.addEventListener('click', () => playTrack(track, tracks));
    const cover = document.createElement('div'); cover.className = 'cover-wrap'; cover.append(image, play);
    const title = document.createElement('b'); title.className = 'track-title'; title.textContent = track.title;
    const artist = document.createElement('span'); artist.className = 'track-artist'; artist.textContent = track.artist;
    const info = document.createElement('div'); info.className = 'track-card-info'; info.append(title, artist);
    const duration = document.createElement('span'); duration.className = 'preview-tag'; duration.textContent = 'PREVIEW';
    card.append(cover, info, duration); grid.append(card);
  });
  $('#emptySearch').classList.toggle('hidden', tracks.length > 0);
}
async function searchMusic(term) {
  if (!term.trim()) { renderResults([]); return; }
  $('#loadingState').classList.remove('hidden'); $('#emptySearch').classList.add('hidden');
  try {
    const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=18`);
    if (!response.ok) throw new Error('Search failed');
    const payload = await response.json();
    const tracks = (payload.results || []).filter((item) => item.previewUrl).map((item) => ({
      title: item.trackName, artist: item.artistName, album: item.collectionName,
      artwork: item.artworkUrl100?.replace('100x100bb', '300x300bb'), url: item.previewUrl, source: 'online'
    }));
    renderResults(tracks);
    if (!tracks.length) toast('No encontramos previews para esa búsqueda. Prueba otro término.');
  } catch {
    renderResults([]); toast('No se pudo conectar con el catálogo. Revisa tu conexión a internet.');
  } finally { $('#loadingState').classList.add('hidden'); }
}
function debounceSearch(value) {
  clearTimeout(state.searchTimer);
  state.searchTimer = setTimeout(() => searchMusic(value), 350);
}
function addLocalFiles(files, destination = 'library') {
  const audioFiles = [...files].filter((file) => file.type.startsWith('audio/') || /\.(mp3|wav|flac|m4a|ogg|aac)$/i.test(file.name));
  if (!audioFiles.length) { toast('Elige archivos de audio compatibles.'); return; }
  const entries = audioFiles.map((file) => ({ title: file.name.replace(/\.[^.]+$/, ''), artist: 'Archivo local', album: file.name, artwork: '', url: URL.createObjectURL(file), source: 'local', file }));
  if (destination === 'stems') {
    state.stems.push(...entries); renderStems(); toast(`${entries.length} ${entries.length === 1 ? 'pista agregada' : 'pistas agregadas'} al mixer.`);
  } else {
    state.library.push(...entries); renderLibrary(); toast(`${entries.length} ${entries.length === 1 ? 'canción agregada' : 'canciones agregadas'} a tu biblioteca.`);
  }
}
function renderLibrary() {
  const list = $('#libraryList'); list.replaceChildren();
  $('#libraryCount').textContent = `${state.library.length} ${state.library.length === 1 ? 'canción' : 'canciones'}`;
  $('#libraryEmpty').classList.toggle('hidden', state.library.length > 0);
  state.library.forEach((track, index) => {
    const row = document.createElement('div'); row.className = 'library-row';
    const number = document.createElement('span'); number.className = 'row-number'; number.textContent = String(index + 1).padStart(2, '0');
    const title = document.createElement('div'); title.className = 'library-track'; title.innerHTML = `<span class="mini-cover">♫</span><span><b>${escapeText(track.title)}</b><small>Archivo de este dispositivo</small></span>`;
    const format = document.createElement('span'); format.className = 'file-format'; format.textContent = track.file.name.split('.').pop().toUpperCase();
    const play = document.createElement('button'); play.className = 'row-play'; play.textContent = '▶'; play.setAttribute('aria-label', `Reproducir ${track.title}`); play.addEventListener('click', () => playTrack(track, state.library));
    row.append(number, title, format, play); list.append(row);
  });
}
function renderStems() {
  const list = $('#stemList'); list.replaceChildren();
  $('#stemCount').textContent = `${state.stems.length} ${state.stems.length === 1 ? 'PISTA' : 'PISTAS'}`;
  if (!state.stems.length) {
    const empty = document.createElement('div'); empty.className = 'stem-empty'; empty.innerHTML = '<span>〰</span><b>Aún no hay pistas</b><small>Importa tus stems para empezar a mezclar.</small>'; list.append(empty); return;
  }
  state.stems.forEach((stem, index) => {
    const row = document.createElement('div'); row.className = 'stem-row';
    const color = document.createElement('span'); color.className = `stem-color stem-color-${index % 4}`;
    const nameWrap = document.createElement('div'); nameWrap.className = 'stem-name';
    const name = document.createElement('b'); name.textContent = stem.title;
    const status = document.createElement('small'); status.textContent = 'LISTA'; nameWrap.append(name, status);
    const volume = document.createElement('input'); volume.type = 'range'; volume.min = '0'; volume.max = '1'; volume.step = '0.01'; volume.value = '1'; volume.className = 'stem-volume'; volume.setAttribute('aria-label', `Volumen de ${stem.title}`);
    const mute = document.createElement('button'); mute.className = 'stem-mute'; mute.textContent = 'M'; mute.title = 'Silenciar';
    mute.addEventListener('click', () => { stem.muted = !stem.muted; mute.classList.toggle('muted', stem.muted); mute.setAttribute('aria-pressed', String(stem.muted)); });
    row.append(color, nameWrap, volume, mute); list.append(row);
  });
}
let stemAudios = [];
function playStems() {
  if (!state.stems.length) { toast('Primero agrega stems al mixer.'); return; }
  stopStems();
  stemAudios = state.stems.map((stem, index) => {
    const player = new Audio(stem.url); player.volume = 1;
    const slider = document.querySelectorAll('.stem-volume')[index];
    const mute = document.querySelectorAll('.stem-mute')[index];
    player.volume = Number(slider.value); player.muted = stem.muted || false;
    slider.addEventListener('input', () => player.volume = Number(slider.value));
    mute.addEventListener('click', () => player.muted = stem.muted);
    return player;
  });
  Promise.all(stemAudios.map((player) => player.play().catch(() => {})));
  $('#playStems').classList.add('playing'); $('#playStems').textContent = 'Ⅱ';
}
function stopStems() {
  stemAudios.forEach((player) => { player.pause(); player.currentTime = 0; }); stemAudios = [];
  $('#playStems').classList.remove('playing'); $('#playStems').textContent = '▶';
}

$('#searchInput').addEventListener('input', (event) => debounceSearch(event.target.value));
$('#searchInput').addEventListener('keydown', (event) => { if (event.key === 'Enter') { clearTimeout(state.searchTimer); searchMusic(event.target.value); } });
$('#exploreButton').addEventListener('click', () => { $('#searchInput').focus(); $('#searchInput').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
$('#studioButton').addEventListener('click', () => setView('splitter'));
document.querySelectorAll('.nav-item').forEach((button) => button.addEventListener('click', () => setView(button.dataset.view)));
$('#addMusicButton').addEventListener('click', () => $('#localAudioInput').click());
$('#addMusicEmpty').addEventListener('click', () => $('#localAudioInput').click());
$('#localAudioInput').addEventListener('change', (event) => { addLocalFiles(event.target.files); event.target.value = ''; });
$('#stemInput').addEventListener('change', (event) => { addLocalFiles(event.target.files, 'stems'); event.target.value = ''; });
$('#dropZone').addEventListener('dragover', (event) => { event.preventDefault(); $('#dropZone').classList.add('drag-over'); });
$('#dropZone').addEventListener('dragleave', () => $('#dropZone').classList.remove('drag-over'));
$('#dropZone').addEventListener('drop', (event) => { event.preventDefault(); $('#dropZone').classList.remove('drag-over'); addLocalFiles(event.dataTransfer.files, 'stems'); });
$('#playStems').addEventListener('click', () => stemAudios.some((player) => !player.paused) ? stopStems() : playStems());
$('#stopStems').addEventListener('click', stopStems);
$('#mainPlayButton').addEventListener('click', togglePlayback);
$('#volumeSlider').addEventListener('input', (event) => audio.volume = Number(event.target.value));
$('#progressSlider').addEventListener('input', (event) => { if (audio.duration) audio.currentTime = audio.duration * Number(event.target.value) / 100; });
audio.addEventListener('timeupdate', () => { $('#currentTime').textContent = formatTime(audio.currentTime); $('#progressSlider').value = audio.duration ? audio.currentTime / audio.duration * 100 : 0; });
audio.addEventListener('loadedmetadata', () => $('#duration').textContent = formatTime(audio.duration));
audio.addEventListener('ended', () => {
  if ($('#repeatButton').classList.contains('selected')) { audio.currentTime = 0; audio.play(); return; }
  if (state.index + 1 < state.queue.length) playTrack(state.queue[state.index + 1], state.queue);
  else { $('#mainPlayButton').textContent = '▶'; $('#progressSlider').value = 0; }
});
$('#nextButton').addEventListener('click', () => { if (state.queue[state.index + 1]) playTrack(state.queue[state.index + 1], state.queue); });
$('#previousButton').addEventListener('click', () => { if (audio.currentTime > 3) audio.currentTime = 0; else if (state.queue[state.index - 1]) playTrack(state.queue[state.index - 1], state.queue); });
$('#repeatButton').addEventListener('click', (event) => { event.currentTarget.classList.toggle('selected'); toast(event.currentTarget.classList.contains('selected') ? 'Repetir una canción activado.' : 'Repetición desactivada.'); });
$('#shuffleButton').addEventListener('click', (event) => { event.currentTarget.classList.toggle('selected'); toast('Modo aleatorio actualizado.'); });
$('#likeButton').addEventListener('click', (event) => { event.currentTarget.classList.toggle('liked'); event.currentTarget.textContent = event.currentTarget.classList.contains('liked') ? '♥' : '♡'; });
$('#createPlaylist').addEventListener('click', () => toast('Playlists personalizadas: próximamente.'));
