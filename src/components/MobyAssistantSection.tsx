import { useRef, useState } from 'react';
import { ASSETS, type Translations } from '../data/launcherData';
import { audioSynth } from '../utils/audioSynth';
import { MicControlPopup, MonsterTruckMicTrack } from './MonsterTruckMicTrack';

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
  const [micEnabled, setMicEnabled] = useState(false);
  const [micPopupOpen, setMicPopupOpen] = useState(false);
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
        const arcY = Math.sin(raw * Math.PI) * -16 + Math.sin(raw * Math.PI * 5) * 10;
        const curY = distY * e + arcY;
        const curScale = 1.16 - 0.14 * e + Math.sin(raw * Math.PI) * 0.14;
        const curRot = Math.sin(raw * Math.PI) * 9 + Math.cos(raw * Math.PI * 5) * 7;

        if (flyerRef.current) {
          flyerRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) scale(${curScale.toFixed(3)}) rotate(${curRot.toFixed(2)}deg)`;
        }
        if (bgTrackRef.current) {
          bgTrackRef.current.style.transform = `translate3d(${(-e * 50).toFixed(3)}%, 0, 0)`;
        }
        if (windRef.current) {
          windRef.current.style.transform = `translate3d(${(150 - e * 460).toFixed(1)}px, 0, 0)`;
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
    setMicPopupOpen(true);
    audioSynth.playChime('pop');
  };

  const handleSetMic = (enabled: boolean) => {
    setMicEnabled(enabled);
    setMicActive(enabled);
    if (enabled) {
      setPanelOpen(true);
      setReply('Microfono attivo! Ti ascolto Leo, dimmi pure una domanda o un calcolo.');
    }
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
              ? 'bg-emerald-live text-on-emerald-live scale-110 ring-2 ring-gold-bright'
              : 'bg-emerald-live/90 text-on-emerald-live hover:brightness-105'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {micEnabled ? 'graphic_eq' : 'mic_off'}
          </span>
        </button>
      </div>

      {/* Monster Truck launch lane between Container 1 and Container 2 */}
      <MonsterTruckMicTrack
        micEnabled={micEnabled}
        onMicPopupOpen={() => setMicPopupOpen(true)}
        onTriggerConfetti={onTriggerConfetti}
        onAddPoints={onAddPoints}
        onCrashImpact={() => {
          setMicActive(true);
          window.setTimeout(() => setMicActive(false), 600);
        }}
      />

      <div className="relative mx-auto mt-2 w-[92%] max-w-[320px] h-[84px] rounded-lg gold-engraved-3d flex items-end justify-between px-3 pb-1 overflow-visible">
        {/* Clipped inner backdrop (city, ambient clouds, flight wind streaks) so Moby can rise freely outside */}
        <div className="pointer-events-none absolute inset-0 rounded-[6px] overflow-hidden">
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

          {/* Ambient drifting sky clouds across Moby's futuristic skyline */}
          <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
            <svg
              viewBox="0 0 96 40"
              className={`absolute top-1 left-0 w-[68px] h-auto opacity-65 gpu-layer ${
                showWind ? 'animate-cloud-drift-fast' : 'animate-cloud-drift-a'
              }`}
            >
              <path
                d="M16,32 H78 C86,32 91,26 90,19 C89,12 82,8 75,10 C71,4 61,2 53,6 C47,1 35,2 30,9 C22,9 15,15 15,22 C9,23 7,32 16,32 Z"
                fill="#F8FAFC"
              />
              <path
                d="M14,29 H82 C85,29 88,26 88,24 C86,28 82,30 76,30 H18 C12,30 10,27 11,24 C10,27 11,29 14,29 Z"
                fill="#BAE6FD"
                opacity="0.7"
              />
            </svg>
            <svg
              viewBox="0 0 84 34"
              className={`absolute top-5 left-0 w-[54px] h-auto opacity-45 gpu-layer ${
                showWind ? 'animate-cloud-drift-fast' : 'animate-cloud-drift-b'
              }`}
            >
              <path
                d="M14,28 H70 C77,28 81,23 80,17 C79,11 73,8 67,9 C63,3 54,2 47,6 C41,2 31,4 27,10 C19,10 13,15 13,21 C8,22 7,28 14,28 Z"
                fill="#E0F2FE"
              />
            </svg>
          </div>

          {/* High-speed clouds & curling wind gusts during Moby's flight */}
          {showWind && (
            <svg
              ref={windRef}
              viewBox="0 0 420 108"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full gpu-layer overflow-visible"
              aria-hidden="true"
            >
              <g transform="translate(268, 4)">
                <path
                  d="M14,29 H76 C83,29 88,24 87,17 C86,11 80,7 73,9 C69,3 59,1 52,5 C46,0 35,2 30,8 C22,8 16,13 15,20 C9,21 7,29 14,29 Z"
                  fill="#F8FAFC"
                  opacity="0.92"
                />
                <path
                  d="M13,26 H79 C82,26 85,23 85,21 C83,25 79,27 73,27 H17 C12,27 9,24 10,22 C10,24 11,26 13,26 Z"
                  fill="#7DD3FC"
                  opacity="0.55"
                />
              </g>
              <g transform="translate(32, 42)">
                <path
                  d="M12,25 H62 C68,25 72,21 71,15 C70,9 65,6 59,7 C55,2 47,1 41,5 C36,1 27,3 23,8 C17,8 12,12 12,17 C7,18 6,25 12,25 Z"
                  fill="#E0F2FE"
                  opacity="0.88"
                />
                <path
                  d="M12,23 H64 C67,23 69,20 69,18 C67,22 64,23 59,23 H15 C11,23 9,21 10,19 C9,21 10,23 12,23 Z"
                  fill="#38BDF8"
                  opacity="0.45"
                />
              </g>
              <g transform="translate(310, 68)">
                <path
                  d="M10,22 H54 C59,22 63,18 62,13 C61,8 56,5 51,6 C48,2 41,1 36,4 C31,1 24,2 20,7 C14,7 10,11 10,15 C6,16 5,22 10,22 Z"
                  fill="#F8FAFC"
                  opacity="0.82"
                />
              </g>
              <g strokeLinecap="round" fill="none" className="animate-wind-gust">
                <path d="M235,18 H365 C376,18 380,8 370,5 C363,3 358,9 363,13" stroke="#F8FAFC" strokeWidth="3" opacity="0.88" />
                <line x1="115" y1="28" x2="238" y2="28" stroke="#38BDF8" strokeWidth="2.8" opacity="0.92" />
                <path d="M180,44 H312 C322,44 326,54 316,57 C310,59 305,54 309,50" stroke="#FCD34D" strokeWidth="2.4" opacity="0.88" />
                <line x1="10" y1="52" x2="145" y2="52" stroke="#F8FAFC" strokeWidth="2.6" opacity="0.8" />
                <path d="M135,70 H292 C304,70 308,61 299,58" stroke="#38BDF8" strokeWidth="2.6" opacity="0.88" />
                <line x1="40" y1="86" x2="205" y2="86" stroke="#FCD34D" strokeWidth="2.2" opacity="0.82" />
              </g>
            </svg>
          )}
        </div>

        <button
          type="button"
          onClick={launchMoby}
          aria-label="Attiva Assistente Moby"
          className="relative z-20 flex flex-col items-center justify-end gap-0 rounded-xl px-1 cursor-pointer transition-transform duration-state-change hover:scale-105 active:scale-95 overflow-visible"
        >
          <div
            ref={flyerRef}
            className="relative flex flex-col items-center justify-end h-[88px] w-[84px] gpu-layer overflow-visible"
          >
            <img
              src={ASSETS.mobyAssistant}
              alt="Assistente Moby"
              referrerPolicy="no-referrer"
              className={`relative z-20 h-[84px] w-[84px] object-contain drop-shadow-[0_5px_9px_rgba(9,13,22,0.78)] transition-transform duration-200 ${
                showCrest ? '-translate-y-[8px]' : 'translate-y-0'
              }`}
            />
            {showCrest && (
              <svg
                viewBox="0 0 140 76"
                className="animate-superman-merge pointer-events-none absolute left-1/2 bottom-[-2px] -translate-x-1/2 z-10 w-[48px] h-auto gpu-layer overflow-visible"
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
                className="animate-merge-flash pointer-events-none absolute left-1/2 bottom-[0px] h-12 w-14 rounded-full border-[3px] border-gold-bright shadow-[0_0_18px_rgba(252,211,77,0.95)] gpu-layer"
                aria-hidden="true"
              />
            )}
          </div>
          <span
            ref={clickBadgeRef}
            className="relative z-20 -mt-1.5 rounded-full bg-ink-light border-2 border-ink-dark px-2.5 py-0.5 font-display text-label-sm leading-none text-ink-dark whitespace-nowrap shadow-sm"
          >
            Clicca
          </span>
          {/* Animated pointing hand cursor simulating tap on Moby */}
          {!flightRunning && !panelOpen && (
            <span
              className="pointer-events-none absolute left-[64%] bottom-[12px] z-30"
              aria-hidden="true"
            >
              <span className="animate-hand-ripple absolute left-[8px] top-[3px] h-6 w-6 rounded-full border-2 border-sky-action bg-sky-action/25" />
              <svg
                viewBox="0 0 36 36"
                className="animate-hand-click relative h-7 w-7 drop-shadow-[0_3px_5px_rgba(9,13,22,0.85)]"
              >
                {/* Sculpted white cartoon pointing hand with comic ink outline */}
                <path
                  d="M11,4 C9.3,4 8,5.3 8,7 L8,19 L5.5,17.2 C4.1,16.2 2.2,16.7 1.6,18.2 C1.1,19.4 1.6,20.8 2.6,21.6 L10.5,29.5 C12.4,31.4 15,32.5 17.8,32.5 L22.5,32.5 C27.2,32.5 31,28.7 31,24 L31,15.5 C31,13.8 29.7,12.5 28,12.5 C27.1,12.5 26.3,12.9 25.8,13.5 C25.4,12.1 24.1,11.1 22.5,11.1 C21.6,11.1 20.8,11.5 20.2,12.1 C19.8,10.7 18.5,9.7 17,9.7 C15.9,9.7 14.9,10.2 14.3,11 L14.3,7 C14.3,5.3 12.8,4 11,4 Z"
                  fill="#F8FAFC"
                  stroke="#0F172A"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                />
                {/* Knuckle shading lines */}
                <path d="M14.3,16 L14.3,19.5 M20.2,15 L20.2,19 M25.8,15.5 L25.8,19.5" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
                {/* Wrist cuff accent */}
                <path d="M12.5,27.5 Q18.5,29.5 25.5,27.5" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
              </svg>
            </span>
          )}
        </button>

        <button
          ref={btnRef}
          type="button"
          onClick={launchMoby}
          aria-label={t.activateMoby}
          className={`relative z-10 gpu-layer flex flex-col items-center justify-end cursor-pointer transition-transform duration-state-change hover:scale-105 active:scale-95 overflow-visible ${
            explodingBtn ? 'animate-btn-explode' : ''
          }`}
        >
          {/* 3D Sculpted Graduation Cap with "Attiva Moby" Ribbon Band fused directly beneath it */}
          <svg
            viewBox="0 0 116 84"
            className="animate-cap-bob h-[76px] w-[105px] overflow-visible drop-shadow-[0_6px_8px_rgba(9,13,22,0.75)] gpu-layer"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="cap-top" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="48%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#090D16" />
              </linearGradient>
              <linearGradient id="cap-crown" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#090D16" />
                <stop offset="45%" stopColor="#1E293B" />
                <stop offset="75%" stopColor="#334155" />
                <stop offset="100%" stopColor="#090D16" />
              </linearGradient>
              <linearGradient id="cap-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="40%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#B45309" />
              </linearGradient>
              <linearGradient id="cap-ribbon" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="35%" stopColor="#FDE047" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>

            {/* Offset cap artwork cleanly centered horizontally */}
            <g transform="translate(14, 0)">
              {/* Skullcap crown beneath the mortarboard */}
              <path
                d="M22,30 L22,47 C22,55 66,55 66,47 L66,30 Z"
                fill="url(#cap-crown)"
                stroke="#020617"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Gold decorative trim above the banner band */}
              <path
                d="M22,41.5 C34,47 54,47 66,41.5 L66,45 C54,50.5 34,50.5 22,45 Z"
                fill="url(#cap-gold)"
                stroke="#020617"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />

              {/* Mortarboard diamond underside thickness */}
              <polygon
                points="4,22 44,39 84,22 84,25.5 44,42.5 4,25.5"
                fill="#020617"
                stroke="#020617"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Mortarboard diamond top surface */}
              <polygon
                points="44,6 84,22 44,38 4,22"
                fill="url(#cap-top)"
                stroke="#020617"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Crisp highlight rim */}
              <polyline
                points="7,22 44,8.5 81,22"
                fill="none"
                stroke="rgba(148,163,184,0.55)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <polygon
                points="44,9 60,15.5 30,29 14,22"
                fill="rgba(255,255,255,0.10)"
              />

              {/* Golden Tassel Cord */}
              <path
                d="M44,21.5 L72,27.5 C74.5,28 75.5,30 75.5,32.5 L75.5,33"
                fill="none"
                stroke="#020617"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M44,21.5 L72,27.5 C74.5,28 75.5,30 75.5,32.5 L75.5,33"
                fill="none"
                stroke="url(#cap-gold)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Center Gold Button */}
              <ellipse
                cx="44"
                cy="21.5"
                rx="4.5"
                ry="2.6"
                fill="url(#cap-gold)"
                stroke="#020617"
                strokeWidth="1.4"
              />
              {/* Swaying Tassel Tail */}
              <g className="animate-tassel-sway">
                <line x1="75.5" y1="28" x2="75.5" y2="43" stroke="#020617" strokeWidth="4" strokeLinecap="round" />
                <line x1="75.5" y1="28" x2="75.5" y2="43" stroke="url(#cap-gold)" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="75.5" cy="43.5" r="3" fill="url(#cap-gold)" stroke="#020617" strokeWidth="1.2" />
                <path
                  d="M72.5,46 L78.5,46 L80.5,56 L70.5,56 Z"
                  fill="url(#cap-gold)"
                  stroke="#020617"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <line x1="74" y1="48" x2="73.2" y2="55" stroke="#78350F" strokeWidth="0.9" opacity="0.6" />
                <line x1="77" y1="48" x2="77.8" y2="55" stroke="#78350F" strokeWidth="0.9" opacity="0.6" />
              </g>
            </g>

            {/* Integrated Ribbon Band fused directly underneath the graduation cap */}
            <g>
              {/* Folded dark ribbon shadow tails */}
              <path
                d="M12,56 L22,58 L16,74 L6,69 Z"
                fill="#92400E"
                stroke="#020617"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M104,56 L94,58 L100,74 L110,69 Z"
                fill="#92400E"
                stroke="#020617"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Main sculpted golden banner band wrapping the cap bottom */}
              <path
                d="M13,54 Q58,61 103,54 L106,74 Q58,82 10,74 Z"
                fill="url(#cap-ribbon)"
                stroke="#020617"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* Crisp glossy top highlight on the ribbon */}
              <path
                d="M17,57 Q58,63.5 99,57"
                fill="none"
                stroke="#FEFCE8"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.88"
              />
              {/* "Attiva Moby" text integrated right onto the cap band */}
              <text
                x="58"
                y="70.5"
                textAnchor="middle"
                fill="#0F172A"
                fontFamily="Fredoka, 'Nunito', sans-serif"
                fontWeight="800"
                fontSize="12.2"
                letterSpacing="0.2"
              >
                {t.activateMoby}
              </text>
            </g>
          </svg>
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

      <MicControlPopup
        open={micPopupOpen}
        micEnabled={micEnabled}
        onSetMic={handleSetMic}
        onClose={() => setMicPopupOpen(false)}
      />
    </section>
  );
}
