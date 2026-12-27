export type LangCode = 'IT' | 'DE' | 'FR' | 'EN' | 'ES';

export const ASSETS = {
  boombox:
    'https://lh3.googleusercontent.com/aida/ALJJyrCkK2BdsdbiP45zgTqPLdOd4sBlqr8P3xZNByOnfbVxtuGbeBysjZkF-ReeZ96Q2fdMRivTRbiVvY72vEw5J8g47eYEHdQCNR6pgLrwVHY7zoCiB3ifxJw7vNSJtZW6rrEen-6_h46pao74G1guFFc0Sh-AlM-V19QcpsaoVP_ixWr2UcueItJdAKGA3wWoAvCQf2z3Tm4tOx7HQ280XTbwE0R0rAqRqDNQr2UDp2h5O9fmIreGLLWy',
  heroBg:
    'https://lh3.googleusercontent.com/aida/ALJJyrBdTOmjEMlyOejxyBXfAPfH7vDmb_1HyIm1ifiPw8Xv4UzzCcOi1W6lmLNFH98_5Bn1v0DBOgXK-4jjH76rSzqWMRw0LFOIOkT2kgB-3FgCt_V_OVIuXw_xzgl3VK2SHbqFJy9b0a4370Mv_S0cHD4g8Hx8PC96SyWdG6tA-ZBdgb7NxqII2kk7BW23E3Rel32aw2vOpBO1izzPtlVI-elU3F9t85onddgz8syfus5EzFHA7RaonFEfnv1E',
  leoAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrCjQM7q6wL83kM_FnSYWdYOGI5yyFdOLEQhmq7dI36Gv377fEthBMp62-_teJgzWqjIxVnyb7t-EH-RRhQ_YftsvgGgi8WhrRl6N7bcFbGnyQ7F2c3pT9C25NQ60OW_1Fn77p7SGY3KZJiQ7kRpJAw9buAgWNaCgP_VWzUgTpo9QJ1A9FGpfgNTy7gv-o4xhekoywVUPtqF0LYaoMMqHOBQ-MPMZTclwvAA2P6abboAFMoj4edwZ8uBRAWe',
  mobyCity:
    'https://lh3.googleusercontent.com/aida/ALJJyrCYs8hewZAdRoEyuOBw7aNTJzOXHanJJ8BwNNTe7HgQcuxerfZ7IKPMHUrlE2TQtIoR2FCXjdUib3ZpPMrT_WcscGDkVkQ5b3RAZRfp_v8seO7PHzCrmdZ2T5Is8dAqhAJxwPWnkmLLv8HQvDc5bBQ7mEvVb0z-LOApCxyIqjgYTT2LC8nSLB2Awz2_RDaE-PcDtaPZhEbh4Jwx7HpZ0ACkXGaBawEchz7EocA1c5bNUQXX_zbAUWAdp3mf',
  mobyAssistant:
    'https://lh3.googleusercontent.com/aida/ALJJyrDC3gbYk_bAdtC4GSdQLqdgYa4B-qWXmyFfWeKaBB5nplb7Vk3CBesPmXTJHH9Gq9CmV0G8U_fqmBe7E3nc5yhYybdNkotB7NqZF1ycslxqrA4aNR8OjEFtWK0NWOsIL5fThS9CLF_p3Bs1uKexoGGKxlRzsrp-yAhFeEB7tZksqGwjb0tmlmqzWFi04wn-f7U_b4yLRgMRbBVcGc4SeMtSjq5wgHoDkorbRmoZleH4Pp6YlmfIHS8Wc8OO',
  parkSkateLogo:
    'https://lh3.googleusercontent.com/aida/ALJJyrDKJkze7R_cquaQ9MV5RfwhurJPaG4-i9Tj5H7XKY41FmHWiKl7o_A-x__Fy67erEe7CX8d0IYjAxlVl7XiE15mpT95mxFfor3WYGO1KjpzxBRJBzopcUqsmSWzIU232jCdAIGh34ufvsgc-BEAGYNBKpkXMJcpCbBdVVlpnM2sVf6WSrDWAxYExtiU0yEfqY4v82TAWs8dN4yfZ1GROVR8LpFUyrdqRCR72IJo8dYq_cR_uxKUUaKVia0',
  flipperLogo:
    'https://lh3.googleusercontent.com/aida/ALJJyrAk6xrRrk_Up2NGvBkHt71KyRDXf1Cz5uG_4Ik4s1i_tceHZGYMuQ4GpfRZZsjpf6HdQZ3WKVMzQMgZTD5VnzGJiCXSXTkNXr09Kz0WAns3yHI86_AwkrxsqJH7agtyCscYjg6TYr6PFwQhSqBX1S8jDJVkxso7Rolp2Y7QU1EhwG7X13Hq0V6rGS8F3GWlaAIofBAzjuzj6iHpJ2Cnkme5YgllNFjoUZ2GHF_-o7BdcQkotm3AFbb6KlSB',
  catMascot:
    'https://lh3.googleusercontent.com/aida/ALJJyrDSnDbiFuoFEJsb28qO3IpKqgYTlRFXe9xd5HMfBotg0AI9qAEkDuyyvqlVREQD0ADN4HPUv9Mkg4gZFfw3daEUezSFxJSA55_9O0O1gpcj3JuUzYcqCDhzcZxtmmFd8dL8SCQXiUjE_loyTKE3oBxGbZS25MfoZBS6AIh3PJBY1_qChWS-EbXB8f3ALq62rQfuveVwY3CVQhNZwOWm6VXdwkwn9sPUKV23MaZsZBeFagHUl3FF_GEiX_Mn',
} as const;

export interface Translations {
  greeting: string;
  ageBadge: string;
  afternoon: string;
  connect: string;
  onAir: string;
  ready: string;
  playing: string;
  openDeck: string;
  fly: string;
  games: string;
  painter: string;
  genius: string;
  explore: string;
  approvedChannels: string;
  arcadeRoom: string;
  assistantArea: string;
  clickHere: string;
  activateMoby: string;
  mobyPanelTitle: string;
  mobyGreeting: string;
  homeworkHelp: string;
  tellStory: string;
  featuredGames: string;
  yourWorld: string;
  pin: string;
  pinnedCount: string;
  approvedSites: string;
  verified: string;
  passport: string;
  exportBtn: string;
  quickActions: string;
  desktopFooterNote: string;
  callParents: string;
  more: string;
}

export const TRANSLATIONS: Record<LangCode, Translations> = {
  IT: {
    greeting: 'Ciao Leo,',
    ageBadge: 'fascia 8+ anni',
    afternoon: 'Buon pomeriggio Leo',
    connect: 'Connetti',
    onAir: 'In onda',
    ready: 'Pronto...',
    playing: 'In riproduzione',
    openDeck: 'Apri Deck',
    fly: 'Vai in volo',
    games: 'Giochi',
    painter: 'Pittore',
    genius: 'Genio',
    explore: 'Esplora',
    approvedChannels: 'Canali approvati',
    arcadeRoom: 'Sala giochi',
    assistantArea: 'AREA ASSISTENTE',
    clickHere: 'Clicca qui',
    activateMoby: 'Attiva Moby',
    mobyPanelTitle: 'Moby Scuola & Aiuto',
    mobyGreeting:
      'Ciao Leo! Super Moby pronto per i compiti, storie spaziali o quiz veloci. Cosa esploriamo oggi?',
    homeworkHelp: 'Aiuto Compiti',
    tellStory: 'Racconta Storia',
    featuredGames: 'Giochi in evidenza',
    yourWorld: 'Il Tuo Mondo',
    pin: 'Fissa',
    pinnedCount: 'fissate',
    approvedSites: 'Siti Approvati',
    verified: '3 Verificati',
    passport: 'Passaporto Globetrotter',
    exportBtn: 'Esporta',
    quickActions: 'Azioni rapide',
    desktopFooterNote: 'Il footer persistente è attivo esclusivamente su dispositivi mobili.',
    callParents: 'Chiama Mamma o Papà',
    more: 'Altro',
  },
  DE: {
    greeting: 'Hallo Leo,',
    ageBadge: 'ab 8 Jahren',
    afternoon: 'Schönen Nachmittag Leo',
    connect: 'Verbinden',
    onAir: 'Auf Sendung',
    ready: 'Bereit...',
    playing: 'Läuft gerade',
    openDeck: 'Deck öffnen',
    fly: 'Losfliegen',
    games: 'Spiele',
    painter: 'Maler',
    genius: 'Genie',
    explore: 'Entdecken',
    approvedChannels: 'Geprüfte Kanäle',
    arcadeRoom: 'Spielhalle',
    assistantArea: 'ASSISTENTENBEREICH',
    clickHere: 'Hier klicken',
    activateMoby: 'Moby starten',
    mobyPanelTitle: 'Moby Schule & Hilfe',
    mobyGreeting:
      'Hallo Leo! Super Moby ist bereit für Hausaufgaben, Weltraumgeschichten und Quizfragen.',
    homeworkHelp: 'Hausaufgaben',
    tellStory: 'Geschichte',
    featuredGames: 'Top-Spiele',
    yourWorld: 'Deine Welt',
    pin: 'Anpinnen',
    pinnedCount: 'angepinnt',
    approvedSites: 'Geprüfte Seiten',
    verified: '3 Geprüft',
    passport: 'Weltreisepass',
    exportBtn: 'Export',
    quickActions: 'Schnellaktionen',
    desktopFooterNote: 'Die feste Fußleiste ist nur auf Mobilgeräten aktiv.',
    callParents: 'Mama oder Papa anrufen',
    more: 'Mehr',
  },
  FR: {
    greeting: 'Salut Leo,',
    ageBadge: '8+ ans',
    afternoon: 'Bon après-midi Leo',
    connect: 'Connecter',
    onAir: 'En direct',
    ready: 'Prêt...',
    playing: 'Lecture...',
    openDeck: 'Ouvrir Deck',
    fly: 'Envoler',
    games: 'Jeux',
    painter: 'Peintre',
    genius: 'Génie',
    explore: 'Explorer',
    approvedChannels: 'Chaînes approuvées',
    arcadeRoom: 'Salle arcade',
    assistantArea: 'ZONE ASSISTANT',
    clickHere: 'Clique ici',
    activateMoby: 'Activer Moby',
    mobyPanelTitle: 'Moby École & Aide',
    mobyGreeting:
      'Salut Leo ! Super Moby est prêt pour tes devoirs, histoires spatiales et quiz rapides.',
    homeworkHelp: 'Aide Devoirs',
    tellStory: 'Histoire',
    featuredGames: 'Jeux à la une',
    yourWorld: 'Ton Monde',
    pin: 'Épingler',
    pinnedCount: 'épinglées',
    approvedSites: 'Sites Approuvés',
    verified: '3 Vérifiés',
    passport: 'Passeport Globe-Trotteur',
    exportBtn: 'Exporter',
    quickActions: 'Actions rapides',
    desktopFooterNote: 'La barre fixe est active uniquement sur mobile.',
    callParents: 'Appeler Maman ou Papa',
    more: 'Plus',
  },
  EN: {
    greeting: 'Hi Leo,',
    ageBadge: 'ages 8+',
    afternoon: 'Good afternoon Leo',
    connect: 'Connect',
    onAir: 'On Air',
    ready: 'Ready...',
    playing: 'Playing',
    openDeck: 'Open Deck',
    fly: 'Take Flight',
    games: 'Games',
    painter: 'Painter',
    genius: 'Genius',
    explore: 'Explore',
    approvedChannels: 'Approved Channels',
    arcadeRoom: 'Arcade Room',
    assistantArea: 'ASSISTANT AREA',
    clickHere: 'Click here',
    activateMoby: 'Activate Moby',
    mobyPanelTitle: 'Moby School & Help',
    mobyGreeting:
      'Hi Leo! Super Moby is ready for homework, space stories, or quick quizzes. What shall we explore?',
    homeworkHelp: 'Homework Help',
    tellStory: 'Tell a Story',
    featuredGames: 'Featured Games',
    yourWorld: 'Your World',
    pin: 'Pin',
    pinnedCount: 'pinned',
    approvedSites: 'Approved Sites',
    verified: '3 Verified',
    passport: 'Globetrotter Passport',
    exportBtn: 'Export',
    quickActions: 'Quick Actions',
    desktopFooterNote: 'The persistent dock footer is active on mobile viewports.',
    callParents: 'Call Mom or Dad',
    more: 'More',
  },
  ES: {
    greeting: '¡Hola Leo,',
    ageBadge: '8+ años',
    afternoon: 'Buenas tardes Leo',
    connect: 'Conectar',
    onAir: 'En vivo',
    ready: 'Listo...',
    playing: 'Sonando',
    openDeck: 'Abrir Deck',
    fly: 'A volar',
    games: 'Juegos',
    painter: 'Pintor',
    genius: 'Genio',
    explore: 'Explorar',
    approvedChannels: 'Canales aprobados',
    arcadeRoom: 'Sala arcade',
    assistantArea: 'ÁREA ASISTENTE',
    clickHere: 'Pulsa aquí',
    activateMoby: 'Activar Moby',
    mobyPanelTitle: 'Moby Escuela y Ayuda',
    mobyGreeting:
      '¡Hola Leo! Súper Moby listo para los deberes, cuentos espaciales y retos rápidos.',
    homeworkHelp: 'Ayuda Deberes',
    tellStory: 'Contar Historia',
    featuredGames: 'Juegos destacados',
    yourWorld: 'Tu Mundo',
    pin: 'Fijar',
    pinnedCount: 'fijadas',
    approvedSites: 'Sitios Aprobados',
    verified: '3 Verificados',
    passport: 'Pasaporte Trotamundos',
    exportBtn: 'Exportar',
    quickActions: 'Acciones rápidas',
    desktopFooterNote: 'La barra fija inferior está activa solo en móviles.',
    callParents: 'Llamar a Mamá o Papá',
    more: 'Más',
  },
};

export interface Track {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  baseFreq: number;
  pattern: number[];
}

export const TRACKS: Track[] = [
  {
    id: 'moby-beat',
    title: 'Super Moby Beat',
    artist: 'Mobile Kid DJ',
    bpm: 120,
    baseFreq: 261.63,
    pattern: [0, 4, 7, 12, 7, 4, 9, 7],
  },
  {
    id: 'skate-funk',
    title: 'Turbo Skate Funk',
    artist: 'Park Beats',
    bpm: 128,
    baseFreq: 293.66,
    pattern: [0, 3, 7, 10, 12, 10, 7, 3],
  },
  {
    id: 'space-run',
    title: 'Avventura Spaziale',
    artist: 'Leo Synth',
    bpm: 112,
    baseFreq: 220.0,
    pattern: [0, 7, 12, 14, 12, 7, 5, 7],
  },
];

export type MiniAppId = 'disegno' | 'quaderno' | 'gif' | 'diario' | 'musica' | 'tastiera';

export interface WorldApp {
  id: MiniAppId;
  label: string;
  icon: string;
  badgeClass: string;
}

export const WORLD_APPS: WorldApp[] = [
  { id: 'disegno', label: 'Disegno', icon: 'palette', badgeClass: 'bg-crimson-cta text-on-crimson-cta' },
  { id: 'quaderno', label: 'Quaderno', icon: 'menu_book', badgeClass: 'bg-gold-bright text-ink-dark' },
  { id: 'gif', label: 'GIF', icon: 'gif_box', badgeClass: 'bg-violet-creative text-on-violet-creative' },
  { id: 'diario', label: 'Diario', icon: 'edit_note', badgeClass: 'bg-emerald-live text-on-emerald-live' },
  { id: 'musica', label: 'Musica', icon: 'music_note', badgeClass: 'bg-sky-action text-on-sky-action' },
  { id: 'tastiera', label: 'Tastiera', icon: 'dialpad', badgeClass: 'bg-dark-primary-container text-dark-on-primary-container' },
];

export interface PortalEntry {
  slug: string;
  title: string;
  url: string;
  category: 'game' | 'site' | 'channel';
  description: string;
  badgeText: string;
  accentColor: string;
  icon: string;
  image?: string;
}

export const PORTAL_ENTRIES: Record<string, PortalEntry> = {
  'park-skate': {
    slug: 'park-skate',
    title: 'Park Skate Arcade',
    url: 'https://park-skate-arcade.ai.studio/',
    category: 'game',
    description: 'Salta rampe, esegui trick acrobatici e raccogli tutte le stelle nel parco skate!',
    badgeText: 'Arcade 3D',
    accentColor: '#FCD34D',
    icon: 'skateboarding',
    image: ASSETS.parkSkateLogo,
  },
  flipper: {
    slug: 'flipper',
    title: 'Arcade Flipper',
    url: 'https://webnerdgb74-prog.github.io/flipper-arcade/',
    category: 'game',
    description: 'Colpisci i bumper luminosi e batti il record nel flipper classico in stile neon.',
    badgeText: 'Flipper Classic',
    accentColor: '#38BDF8',
    icon: 'stadia_controller',
    image: ASSETS.flipperLogo,
  },
  wikipedia: {
    slug: 'wikipedia',
    title: 'Wikipedia',
    url: 'https://it.wikipedia.org/wiki/Pagina_principale',
    category: 'site',
    description: 'Enciclopedia libera e filtrata per ricerche scolastiche, storia e scienze.',
    badgeText: 'Ricerca Sicura',
    accentColor: '#38BDF8',
    icon: 'public',
  },
  natgeo: {
    slug: 'natgeo',
    title: 'NatGeo Kids',
    url: 'https://kids.nationalgeographic.com/',
    category: 'site',
    description: 'Esplora animali straordinari, vulcani, oceani e meraviglie del pianeta.',
    badgeText: 'Natura & Scienza',
    accentColor: '#FCD34D',
    icon: 'explore',
  },
  scratch: {
    slug: 'scratch',
    title: 'Scratch',
    url: 'https://scratch.mit.edu/',
    category: 'site',
    description: 'Crea storie interattive, giochi e animazioni con i blocchi di programmazione.',
    badgeText: 'Coding Creativo',
    accentColor: '#E11D48',
    icon: 'code',
  },
  'rai-yoyo': {
    slug: 'rai-yoyo',
    title: 'Rai Yoyo',
    url: 'https://www.raiplay.it/yoyo',
    category: 'channel',
    description: 'Cartoni animati e programmi educativi approvati per bambini.',
    badgeText: 'Canale TV',
    accentColor: '#38BDF8',
    icon: 'play_circle',
  },
  'focus-junior': {
    slug: 'focus-junior',
    title: 'Focus Kid',
    url: 'https://www.focusjunior.it/',
    category: 'channel',
    description: 'Curiosità scientifiche, esperimenti sicuri e giochi di logica.',
    badgeText: 'Scienza Kid',
    accentColor: '#10B981',
    icon: 'science',
  },
  'scienza-kid': {
    slug: 'scienza-kid',
    title: 'Spazio TV',
    url: 'https://spaceplace.nasa.gov/',
    category: 'channel',
    description: 'Esplora pianeti, galassie, razzi e missioni spaziali con video interattivi.',
    badgeText: 'Astronomia',
    accentColor: '#FCD34D',
    icon: 'rocket_launch',
  },
};

export interface PassportStop {
  id: string;
  name: string;
  icon: string;
  fact: string;
  question: string;
  options: string[];
  answerIndex: number;
}

export const PASSPORT_STOPS: PassportStop[] = [
  {
    id: 'egitto',
    name: 'Egitto',
    icon: 'account_balance',
    fact: 'Le Piramidi di Giza sono state costruite oltre 4.500 anni fa lungo il fiume Nilo!',
    question: 'Quale grande fiume attraversa l’Egitto?',
    options: ['Nilo', 'Danubio', 'Tamigi'],
    answerIndex: 0,
  },
  {
    id: 'italia',
    name: 'Italia',
    icon: 'local_pizza',
    fact: 'L’Italia ha più siti patrimonio dell’UNESCO di qualsiasi altro paese al mondo!',
    question: 'Qual è la forma geografica dell’Italia?',
    options: ['Una stella', 'Uno stivale', 'Un triangolo'],
    answerIndex: 1,
  },
  {
    id: 'giappone',
    name: 'Giappone',
    icon: 'temple_buddhist',
    fact: 'In Giappone esistono treni superveloci chiamati Shinkansen che viaggiano a oltre 300 km/h.',
    question: 'Qual è la capitale del Giappone?',
    options: ['Kyoto', 'Osaka', 'Tokyo'],
    answerIndex: 2,
  },
  {
    id: 'amazzonia',
    name: 'Amazzonia',
    icon: 'forest',
    fact: 'La foresta amazzonica ospita milioni di specie di insetti, uccelli colorati e alberi giganti.',
    question: 'In quale continente si trova l’Amazzonia?',
    options: ['Sud America', 'Europa', 'Oceania'],
    answerIndex: 0,
  },
  {
    id: 'spazio',
    name: 'Spazio',
    icon: 'rocket_launch',
    fact: 'Giove è così grande che potrebbe contenere più di 1.300 pianeti Terra al suo interno!',
    question: 'Qual è il pianeta rosso?',
    options: ['Venere', 'Marte', 'Saturno'],
    answerIndex: 1,
  },
  {
    id: 'islanda',
    name: 'Islanda',
    icon: 'landscape',
    fact: 'L’Islanda è famosa per i geyser, le cascate giganti e l’aurora boreale nei cieli notturni.',
    question: 'Quale luce colorata si vede nel cielo d’Islanda?',
    options: ['Aurora boreale', 'Arcobaleno lunare', 'Cometa blu'],
    answerIndex: 0,
  },
  {
    id: 'peru',
    name: 'Perù',
    icon: 'terrain',
    fact: 'Machu Picchu è un’antica città Inca costruita in cima alle montagne delle Ande.',
    question: 'Chi costruì la città di Machu Picchu?',
    options: ['Romani', 'Inca', 'Vichinghi'],
    answerIndex: 1,
  },
  {
    id: 'kenya',
    name: 'Kenya',
    icon: 'pets',
    fact: 'Nella savana del Kenya vivono leoni, elefanti, giraffe e zebre in grandi parchi naturali.',
    question: 'Qual è l’animale più alto della savana?',
    options: ['Giraffa', 'Zebra', 'Ghepardo'],
    answerIndex: 0,
  },
  {
    id: 'australia',
    name: 'Australia',
    icon: 'surfing',
    fact: 'L’Australia ospita la Grande Barriera Corallina, visibile persino dallo spazio!',
    question: 'Quale animale salta e ha un marsupio?',
    options: ['Orso polare', 'Canguro', 'Lupo'],
    answerIndex: 1,
  },
  {
    id: 'grecia',
    name: 'Grecia',
    icon: 'museum',
    fact: 'I primi Giochi Olimpici della storia nacquero nell’antica Grecia nel 776 a.C.',
    question: 'Dove nacquero i primi Giochi Olimpici?',
    options: ['Grecia', 'Francia', 'Spagna'],
    answerIndex: 0,
  },
];

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  points: number;
}

export const GENIUS_QUIZ: QuizQuestion[] = [
  { q: 'Quanto fa 8 × 7?', options: ['54', '56', '64'], answer: 1, points: 15 },
  { q: 'Quanti pianeti ci sono nel Sistema Solare?', options: ['7', '8', '9'], answer: 1, points: 15 },
  { q: 'Quale gas respiriamo per vivere?', options: ['Ossigeno', 'Elio', 'Azoto puro'], answer: 0, points: 15 },
  { q: 'Quanti lati ha un esagono?', options: ['5', '6', '8'], answer: 1, points: 15 },
  { q: 'Chi ha dipinto la Gioconda?', options: ['Michelangelo', 'Leonardo da Vinci', 'Raffaello'], answer: 1, points: 20 },
];
