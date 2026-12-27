import { useRef, useState } from 'react';
import { ASSETS, type Translations } from '../data/launcherData';
import { audioSynth } from '../utils/audioSynth';

interface MobyAssistantSectionProps {
  t: Translations;
  onTriggerConfetti: (originX: number, originY: number) => void;
  onAddPoints: (amount: number, reason: string) => void;
}

function answerSimpleQuestion(input: string): string {
  const clean = input.trim().toLowerCase();
  if (!clean) {
    return 'Scrivi una domanda o un’operazione come 7 × 8 e ti aiuto subito!';
  }
  // Safe simple arithmetic matcher (no eval)
  const mathMatch = clean.match(/^(\d+(?:[.,]\d+)?)\s*([+\-*/x×÷])\s*(\d+(?:[.,]\d+)?)$/);
  if (mathMatch) {
    const a = Number(mathMatch[1].replace(',', '.'));
    const op = mathMatch[2];
    const b = Number(mathMatch[3].replace(',', '.'));
    let res = 0;
    if (op === '+') res = a + b;
    else if (op === '-') res = a - b;
    else if (op === '*' || op === 'x' || op === '×') res = a * b;
    else if (op === '/' || op === '÷') {
      if (b === 0) return 'Attenzione! Non si può dividere per zero.';
      res = Number((a / b).toFixed(2));
    }
    return `Super Moby calcola: ${a} ${op} ${b} = ${res}! Ottimo lavoro Leo!`;
  }
  if (clean.includes('pianet') || clean.includes('spazi') || clean.includes('marte')) {
    return 'Nel Sistema Solare ci sono 8 pianeti: Mercurio, Venere, Terra, Marte, Giove, Saturno, Urano e Nettuno!';
  }
  if (clean.includes('storia') || clean.includes('raccont')) {
    return 'C’era una volta un giovane esploratore con lo scudo dorato che volava sopra la città di Moby alla ricerca di stelle parlanti...';
  }
  if (clean.includes('dinosaur')) {
    return 'I dinosauri vissero per oltre 160 milioni di anni! Il T-Rex aveva denti lunghi quasi quanto una banana.';
  }
  return 'Bella domanda Leo! Prova a cercare su Wikipedia nel box Siti Approvati qui sotto, oppure scrivi un’operazione matematica!';
}

export function MobyAssistantSection({
  t,
  onTriggerConfetti,
  onAddPoints,
}: MobyAssistantSectionProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [flightRunning, setFlightRunning] = useState(false);
  const [showCrest, setShowCrest] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [showWind, setShowWind] = useState(false);
  const [explodingBtn, setExplodingBtn] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [reply, setReply] = useState<string>(t.mobyGreeting);
  const [query, setQuery] = useState('');

  const flyerRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const bgTrackRef = useRef<HTMLDivElement>(null);
  const windRef = useRef<SVGSVGElement>(null);
  const clickBadgeRef = useRef<HTMLSpanElement>(null);

  const launchMoby = () => {
    if (panelOpen) {
      setPanelOpen(false);
      return;
    }
    if (flightRunning) return;
    setFlightRunning(true);
    setReply(t.mobyGreeting);
    setShowCrest(true);
    audioSynth.playChime('sparkle');

    window.setTimeout(() => {
      setShowFlash(true);
      if (flyerRef.current) {
        flyerRef.current.style.transform = 'translate3d(0, 0, 0) scale(1.16)';
      }
    }, 310);

    window.setTimeout(() => {
      const flyer = flyerRef.current;
      const btn = btnRef.current;
      if (!flyer || !btn) {
        setFlightRunning(false);
        return;
      }
      if (clickBadgeRef.current) clickBadgeRef.current.style.opacity = '0.25';
      setShowWind(true);

      const flyerRect = flyer.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const distX = btnRect.left + btnRect.width * 0.5 - (flyerRect.left + flyerRect.width * 0.5);
      const distY = btnRect.top + btnRect.height * 0.5 - (flyerRect.top + flyerRect.height * 0.5);
      const impactX = btnRect.left + btnRect.width * 0.5;
      const impactY = btnRect.top + btnRect.height * 0.5;

      const duration = 820;
      const start = performance.now();

      const easeInOutQuart = (v: number) =>
        v < 0.5 ? 8 * v * v * v * v : 1 - Math.pow(-2 * v + 2, 4) / 2;

      const step = (now: number) => {
        const raw = Math.min((now - start) / duration, 1);
        const e = easeInOutQuart(raw);
        const curX = distX * e;
        const arcY = Math.sin(raw * Math.PI) * -14;
        const curY = distY * e + arcY;
        const curScale = 1.16 - 0.14 * e + Math.sin(raw * Math.PI) * 0.12;
        const curRot = Math.sin(raw * Math.PI) * 14;

        if (flyerRef.current) {
          flyerRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scale(${curScale.toFixed(3)}) rotate(${curRot.toFixed(2)}deg)`;
        }
        if (bgTrackRef.current) {
          bgTrackRef.current.style.transform = `translate3d(${(-e * 50).toFixed(3)}%, 0, 0)`;
        }
        if (windRef.current) {
          windRef.current.style.transform = `translate3d(${(110 - e * 330).toFixed(1)}px, 0, 0)`;
        }

        if (raw < 1) {
          requestAnimationFrame(step);
        } else {
          if (flyerRef.current) flyerRef.current.style.opacity = '0';
          setExplodingBtn(true);
          onTriggerConfetti(impactX, impactY);
          audioSynth.playChime('success');
          onAddPoints(10, 'Super Moby attivato! +10 pt');

          window.setTimeout(() => {
            setPanelOpen(true);
            setExplodingBtn(false);
            if (flyerRef.current) {
              flyerRef.current.style.transform = 'translate3d(0, 0, 0) scale(1)';
              flyerRef.current.style.opacity = '1';
            }
            if (clickBadgeRef.current) clickBadgeRef.current.style.opacity = '1';
            if (bgTrackRef.current) bgTrackRef.current.style.transform = 'translate3d(0, 0, 0)';
            setShowWind(false);
            setShowFlash(false);
            setFlightRunning(false);
          }, 420);
        }
      };

      requestAnimationFrame(step);
    }, 400);
  };

  const handleClosePanel = () => {
    setPanelOpen(false);
    setShowCrest(false);
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    setReply(answerSimpleQuestion(query));
    audioSynth.playChime('pop');
    setQuery('');
  };

  const handleMic = () => {
    setMicActive(true);
    audioSynth.playChime('pop');
    setPanelOpen(true);
    setReply('Ti ascolto Leo! Tocca "Aiuto Compiti" o "Racconta Storia", oppure scrivi un calcolo qui sotto.');
    window.setTimeout(() => setMicActive(false), 1600);
  };

  return (
    <section
      className="glass-card rounded-xl bg-card-slate p-gutter-sm flex flex-col gap-gutter-sm"
      aria-label="Area Assistente Moby"
    >
      <div className="flex items-center justify-between rounded-full bg-ink-light px-gutter-md py-gutter-xs border-2 border-ink-dark">
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-md text-dark-primary-container" aria-hidden="true">
            smart_toy
          </span>
          <span className="font-label text-label-sm text-ink-dark whitespace-nowrap">
            {t.assistantArea}
          </span>
          <span className="rounded-full bg-gold-bright px-gutter-sm py-gutter-xs font-display text-label-sm text-ink-dark">
            MOBI
          </span>
        </div>
        <button
          type="button"
          onClick={handleMic}
          aria-label="Microfono Moby"
          className={`flex h-7 w-7 items-center justify-center rounded-full cursor-pointer transition-transform ${
            micActive
              ? 'bg-crimson-cta text-on-crimson-cta scale-110'
              : 'bg-emerald-live text-on-emerald-live hover:brightness-105'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {micActive ? 'graphic_eq' : 'mic'}
          </span>
        </button>
      </div>

      <div className="relative rounded-lg gold-engraved-3d overflow-hidden min-h-[96px] py-1 flex items-center justify-between px-gutter-md">
        <div
          ref={bgTrackRef}
          className="pointer-events-none absolute inset-y-0 left-0 w-[200%] flex gpu-layer"
          aria-hidden="true"
        >
          <img
            src={ASSETS.mobyCity}
            alt="Città futuristica di Moby"
            referrerPolicy="no-referrer"
            className="h-full w-1/2 object-cover shrink-0"
          />
          <img
            src={ASSETS.mobyCity}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-1/2 object-cover shrink-0 scale-x-[-1]"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-dark-surface opacity-45" />

        {showWind && (
          <svg
            ref={windRef}
            viewBox="0 0 340 96"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full gpu-layer"
            aria-hidden="true"
          >
            <g strokeLinecap="round" fill="none">
              <line x1="220" y1="20" x2="325" y2="20" stroke="#38BDF8" strokeWidth="2.5" opacity="0.85" />
              <line x1="65" y1="36" x2="170" y2="36" stroke="#FCD34D" strokeWidth="2" opacity="0.8" />
              <line x1="150" y1="58" x2="285" y2="58" stroke="#F8FAFC" strokeWidth="2.5" opacity="0.7" />
              <line x1="25" y1="76" x2="135" y2="76" stroke="#38BDF8" strokeWidth="2" opacity="0.75" />
            </g>
          </svg>
        )}

        <button
          type="button"
          onClick={launchMoby}
          aria-label="Attiva Assistente Moby"
          className="relative z-20 flex flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-0.5 cursor-pointer transition-transform duration-state-change hover:scale-105 active:scale-95 overflow-visible"
        >
          <div
            ref={flyerRef}
            className="relative flex flex-col items-center justify-end h-[66px] w-[68px] gpu-layer overflow-visible"
          >
            <img
              src={ASSETS.mobyAssistant}
              alt="Assistente Moby"
              referrerPolicy="no-referrer"
              className={`relative z-20 h-[56px] w-[56px] object-contain drop-shadow-[0_4px_6px_rgba(9,13,22,0.65)] transition-transform duration-200 ${
                showCrest ? '-translate-y-[10px]' : 'translate-y-0'
              }`}
            />
            {showCrest && (
              <svg
                viewBox="0 0 140 76"
                className="animate-superman-merge pointer-events-none absolute left-1/2 bottom-[-3px] -translate-x-1/2 z-10 w-[96px] h-auto gpu-layer overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  {/* Hover plasma cushion glow beneath surfboard */}
                  <radialGradient id="sb-hover-glow" cx="50%" cy="55%" r="50%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.88" />
                    <stop offset="45%" stopColor="#FCD34D" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                  </radialGradient>
                  {/* 3D extruded hull rim */}
                  <linearGradient id="sb-hull" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7F1D1D" />
                    <stop offset="28%" stopColor="#B45309" />
                    <stop offset="50%" stopColor="#F59E0B" />
                    <stop offset="72%" stopColor="#B45309" />
                    <stop offset="100%" stopColor="#450A0A" />
                  </linearGradient>
                  {/* Sculpted metallic gold bezel */}
                  <linearGradient id="sb-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF9C3" />
                    <stop offset="25%" stopColor="#FACC15" />
                    <stop offset="55%" stopColor="#F59E0B" />
                    <stop offset="82%" stopColor="#FEF08A" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                  {/* Deep faceted crimson enamel deck */}
                  <linearGradient id="sb-ruby" x1="15%" y1="0%" x2="85%" y2="100%">
                    <stop offset="0%" stopColor="#FB7185" />
                    <stop offset="22%" stopColor="#E11D48" />
                    <stop offset="68%" stopColor="#BE123C" />
                    <stop offset="100%" stopColor="#881337" />
                  </linearGradient>
                  {/* Polished gold gradient for the sculpted S crest */}
                  <linearGradient id="sb-s-gold" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FEFCE8" />
                    <stop offset="35%" stopColor="#FDE047" />
                    <stop offset="72%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                  {/* Soft specular diagonal sweep */}
                  <linearGradient id="sb-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
                    <stop offset="55%" stopColor="#FEF9C3" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                  <clipPath id="sb-deck-clip">
                    <polygon points="34,11 106,11 128,28 70,56 12,28" />
                  </clipPath>
                </defs>

                {/* Hover glow cushion + speed slipstream trails */}
                <ellipse cx="70" cy="54" rx="56" ry="15" fill="url(#sb-hover-glow)" />
                <g opacity={showWind ? '0.95' : '0.55'}>
                  <path d="M18,36 Q6,40 0,43" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  <path d="M28,44 Q12,50 4,54" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <path d="M122,36 Q134,40 140,43" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                  <path d="M112,44 Q128,50 136,54" stroke="#FCD34D" strokeWidth="2" strokeLinecap="round" fill="none" />
                </g>

                {/* Thick 3D surfboard hull underside (depth extrusion) */}
                <polygon
                  points="8,29 12,28 70,56 128,28 132,29 132,37 70,66 8,37"
                  fill="url(#sb-hull)"
                  stroke="#0F172A"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                {/* Crisp metallic underside ridge highlight */}
                <polyline
                  points="10,36 70,64 130,36"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="1.2"
                  opacity="0.6"
                  strokeLinejoin="round"
                />

                {/* Outer faceted gold surfboard deck bezel */}
                <polygon
                  points="32,8 108,8 132,28 70,58 8,28"
                  fill="url(#sb-gold)"
                  stroke="#0F172A"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                {/* Top beveled inner highlight */}
                <polyline
                  points="12,28 34,11 106,11 128,28"
                  fill="none"
                  stroke="#FEFCE8"
                  strokeWidth="1.6"
                  opacity="0.88"
                  strokeLinejoin="round"
                />

                {/* Inner deep crimson enamel shield field */}
                <polygon
                  points="36,13 104,13 122,28 70,52 18,28"
                  fill="url(#sb-ruby)"
                  stroke="#0F172A"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Faceted gold pinstripe framing the ruby deck */}
                <polygon
                  points="38,15.5 102,15.5 117.5,28 70,49 22.5,28"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="1.3"
                  opacity="0.72"
                  strokeLinejoin="round"
                />

                {/* Diagonal glass gloss streak across surfboard deck */}
                <g clipPath="url(#sb-deck-clip)">
                  <polygon points="24,6 56,6 32,58 6,58" fill="url(#sb-sheen)" />
                  <polygon points="62,6 70,6 46,58 38,58" fill="rgba(255,255,255,0.18)" />
                </g>

                {/* Perspective-foreshortened 3D Sculpted Superman "S" Emblem flat on the board */}
                <g transform="translate(70, 31) scale(1.24, 0.72)">
                  {/* Extruded dark ruby shadow thickness */}
                  <text
                    x="0"
                    y="15"
                    textAnchor="middle"
                    fill="#450A0A"
                    stroke="#0F172A"
                    strokeWidth="6"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    fontFamily="Fredoka, 'Arial Black', sans-serif"
                    fontWeight="900"
                    fontSize="44"
                  >
                    S
                  </text>
                  {/* Main sculpted metallic gold S */}
                  <text
                    x="0"
                    y="11"
                    textAnchor="middle"
                    fill="url(#sb-s-gold)"
                    stroke="#0F172A"
                    strokeWidth="4.6"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    fontFamily="Fredoka, 'Arial Black', sans-serif"
                    fontWeight="900"
                    fontSize="44"
                  >
                    S
                  </text>
                  {/* Crisp inner specular rim highlight */}
                  <text
                    x="-0.8"
                    y="9.5"
                    textAnchor="middle"
                    fill="none"
                    stroke="#FEFCE8"
                    strokeWidth="1.2"
                    opacity="0.75"
                    fontFamily="Fredoka, 'Arial Black', sans-serif"
                    fontWeight="900"
                    fontSize="44"
                  >
                    S
                  </text>
                </g>

                {/* Soft contact shadow right under Moby's shoes */}
                <ellipse cx="70" cy="29" rx="18" ry="5" fill="#0F172A" opacity="0.34" />
              </svg>
            )}
            {showFlash && (
              <span
                className="animate-merge-flash pointer-events-none absolute left-1/2 bottom-[-2px] h-16 w-20 rounded-full border-[3px] border-gold-bright shadow-[0_0_18px_rgba(252,211,77,0.95)] gpu-layer"
                aria-hidden="true"
              />
            )}
          </div>
          <span
            ref={clickBadgeRef}
            className="rounded-full bg-ink-light border-2 border-ink-dark px-gutter-sm py-0.5 font-display text-label-sm leading-none text-ink-dark whitespace-nowrap"
          >
            {t.clickHere}
          </span>
        </button>

        <button
          ref={btnRef}
          type="button"
          onClick={launchMoby}
          className={`relative z-10 glass-pill gpu-layer inline-flex items-center justify-center gap-gutter-xs rounded-full bg-ink-light text-ink-dark px-gutter-md py-gutter-xs cursor-pointer transition-all duration-state-change hover:brightness-95 overflow-visible whitespace-nowrap ${
            explodingBtn ? 'animate-btn-explode' : ''
          }`}
        >
          <span className="material-symbols-outlined text-title-md text-gold-frame" aria-hidden="true">
            menu_book
          </span>
          <span className="font-display text-label-sm text-ink-dark">{t.activateMoby}</span>
        </button>
      </div>

      {/* Expandable Moby Assistant Section */}
      {panelOpen && (
        <div className="engrave-3d-dark rounded-lg bg-tile-slate p-gutter-sm flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs min-w-0">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-bright text-ink-dark">
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  school
                </span>
              </span>
              <span className="font-display text-title-sm text-gold-bright truncate">
                {t.mobyPanelTitle}
              </span>
            </div>
            <button
              type="button"
              onClick={handleClosePanel}
              aria-label="Chiudi Assistente Moby"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-card-slate text-ink-light hover:bg-tile-slate-hover cursor-pointer"
            >
              <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <p className="font-body text-body-sm text-dark-on-surface leading-snug m-0">{reply}</p>

          <form onSubmit={handleAsk} className="flex items-center gap-1.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Es: 8 × 7 oppure spazio..."
              className="flex-1 min-w-0 rounded-full bg-ink-dark border border-gold-frame/60 px-3 py-1.5 text-xs font-body text-ink-light placeholder:text-dark-on-surface-variant/70 focus:outline-none focus:border-gold-bright"
            />
            <button
              type="submit"
              className="glass-pill-soft rounded-full bg-gold-bright text-ink-dark px-3 py-1.5 font-label text-label-sm cursor-pointer shrink-0"
            >
              Chiedi
            </button>
          </form>

          <div className="grid grid-cols-2 gap-gutter-xs">
            <button
              type="button"
              onClick={() => {
                setReply(
                  'Perfetto Leo! Dimmi l’esercizio di matematica (es. 9 × 6) o scienze e lo risolviamo insieme passo dopo passo.'
                );
                audioSynth.playChime('pop');
              }}
              className="glass-pill rounded-full bg-dark-primary-container text-dark-on-primary-container py-1.5 px-2 flex items-center justify-center gap-1 cursor-pointer hover:brightness-110"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                calculate
              </span>
              <span className="font-label text-label-sm whitespace-nowrap">{t.homeworkHelp}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setReply(
                  'C’era una volta un giovane esploratore con lo scudo dorato che volava sopra la città di Moby alla scoperta di pianeti di cristallo...'
                );
                audioSynth.playChime('sparkle');
              }}
              className="glass-pill rounded-full bg-emerald-live text-on-emerald-live py-1.5 px-2 flex items-center justify-center gap-1 cursor-pointer hover:brightness-105"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                auto_stories
              </span>
              <span className="font-label text-label-sm whitespace-nowrap">{t.tellStory}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
