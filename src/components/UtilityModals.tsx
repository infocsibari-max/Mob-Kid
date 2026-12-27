import { useState } from 'react';
import {
  ASSETS,
  GENIUS_QUIZ,
  type MiniAppId,
  type PassportStop,
  type Translations,
} from '../data/launcherData';
import type { AvatarAccessories } from './HeroStage';
import {
  AvatarGlassesSvg,
  GLASSES_COLLECTION,
  type GlassesStyleId,
} from './AvatarGlasses';
import { audioSynth } from '../utils/audioSynth';

function ModalFrame({
  title,
  icon,
  onClose,
  children,
}: {
  title: string;
  icon: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/75 backdrop-blur-sm p-3">
      <div className="glass-card w-full max-w-sm rounded-2xl bg-card-slate overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-tile-slate border-b border-gold-frame/50">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-headline-sm text-gold-bright" aria-hidden="true">
              {icon}
            </span>
            <h3 className="font-display text-headline-sm text-gold-bright truncate m-0">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer hover:brightness-110"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="p-4 overflow-y-auto flex flex-col gap-3">{children}</div>
      </div>
    </div>
  );
}

export function AvatarStudioModal({
  open,
  accessories,
  onToggle,
  onSelectGlasses,
  onClose,
}: {
  open: boolean;
  accessories: AvatarAccessories;
  onToggle: (key: keyof AvatarAccessories) => void;
  onSelectGlasses: (styleId: GlassesStyleId | null) => void;
  onClose: () => void;
}) {
  if (!open) return null;
  const activeStyle: GlassesStyleId = accessories.glassesStyle || 'neon-visor';
  const items: Array<{ key: 'aura' | 'magicFilter'; label: string; icon: string }> = [
    { key: 'aura', label: 'Aura Dorata Luminosa', icon: 'wb_sunny' },
    { key: 'magicFilter', label: 'Filtro Magia Neon', icon: 'auto_fix_high' },
  ];

  return (
    <ModalFrame title="Personalizza Leo" icon="checkroom" onClose={onClose}>
      <div className="flex flex-col gap-3">
        {/* Live Mini Preview of Leo */}
        <div
          className={`relative rounded-xl border border-gold-frame/50 overflow-hidden bg-tile-slate h-36 flex items-end justify-center ${
            accessories.magicFilter ? 'saturate-150 contrast-110' : ''
          }`}
        >
          <img
            src={ASSETS.heroBg}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-80"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-transparent opacity-65" />
          {accessories.aura && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 h-28 w-28 rounded-full bg-gold-bright/30 blur-xl" />
          )}
          <div className="relative inline-flex items-end justify-center z-10">
            <img
              src={ASSETS.leoAvatar}
              alt="Anteprima avatar di Leo"
              referrerPolicy="no-referrer"
              className="h-32 w-auto object-contain drop-shadow-xl select-none"
            />
            {accessories.glasses && (
              <AvatarGlassesSvg
                styleId={activeStyle}
                uid="studio-preview"
                className="pointer-events-none absolute left-1/2 top-[22.5%] -translate-x-1/2 -translate-y-1/2 z-20 w-[35%] h-auto drop-shadow-[0_2px_4px_rgba(9,13,22,0.75)]"
              />
            )}
          </div>
          {accessories.glasses && (
            <span className="absolute top-2 left-2 z-20 rounded-full bg-ink-dark/80 border border-gold-frame/60 px-2 py-0.5 font-label text-[9px] text-gold-bright">
              {GLASSES_COLLECTION.find((g) => g.id === activeStyle)?.name}
            </span>
          )}
        </div>

        {/* Galleria Occhiali */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-display text-title-sm text-gold-bright">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                eyeglasses
              </span>
              <span>Galleria Occhiali</span>
            </span>
            <button
              type="button"
              onClick={() => {
                onSelectGlasses(null);
                audioSynth.playChime('pop');
              }}
              className={`rounded-full px-2.5 py-0.5 font-label text-[10px] cursor-pointer transition-colors ${
                !accessories.glasses
                  ? 'bg-crimson-cta text-on-crimson-cta'
                  : 'bg-tile-slate text-dark-on-surface hover:text-ink-light'
              }`}
            >
              {accessories.glasses ? 'Togli' : 'Nessuno'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {GLASSES_COLLECTION.map((g) => {
              const selected = accessories.glasses && activeStyle === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onSelectGlasses(g.id);
                    audioSynth.playChime('sparkle');
                  }}
                  aria-pressed={selected}
                  className={`engrave-3d-dark relative rounded-xl p-2 flex flex-col items-center gap-1.5 cursor-pointer transition-all hover:bg-tile-slate-hover ${
                    selected
                      ? `bg-tile-slate-hover ring-2 ${g.accentClass}`
                      : 'bg-tile-slate'
                  }`}
                >
                  {selected && (
                    <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-live text-on-emerald-live">
                      <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                        check
                      </span>
                    </span>
                  )}
                  <div className="w-full h-11 rounded-lg bg-gradient-to-b from-slate-canvas-top to-ink-dark flex items-center justify-center px-2">
                    <AvatarGlassesSvg
                      styleId={g.id}
                      uid={`gallery-${g.id}`}
                      className="w-full max-w-[96px] h-auto drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                  <div className="w-full flex items-center justify-between gap-1 px-0.5">
                    <span className="font-label text-[11px] leading-tight text-ink-light truncate">
                      {g.name}
                    </span>
                    <span className="font-mono text-[9px] text-dark-tertiary shrink-0">
                      {g.tag}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Altri Effetti Avatar */}
        <div className="border-t border-gold-frame/30 pt-2.5 flex flex-col gap-2">
          {items.map((item) => {
            const active = Boolean(accessories[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onToggle(item.key);
                  audioSynth.playChime('pop');
                }}
                className={`engrave-3d-dark rounded-xl px-3 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  active ? 'bg-tile-slate-hover border-gold-bright' : 'bg-tile-slate'
                }`}
              >
                <span className="flex items-center gap-2 font-label text-label-md text-ink-light">
                  <span
                    className={`material-symbols-outlined text-title-md ${
                      active ? 'text-gold-bright' : 'text-dark-on-surface'
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-label text-[10px] ${
                    active
                      ? 'bg-emerald-live text-on-emerald-live'
                      : 'bg-card-slate text-dark-on-surface'
                  }`}
                >
                  {active ? 'ON' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </ModalFrame>
  );
}

export function GeniusQuizModal({
  open,
  onClose,
  onAddPoints,
}: {
  open: boolean;
  onClose: () => void;
  onAddPoints: (amount: number, reason: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<'ok' | 'no' | null>(null);

  if (!open) return null;
  const q = GENIUS_QUIZ[index % GENIUS_QUIZ.length];

  const handleAnswer = (optIdx: number) => {
    if (feedback) return;
    if (optIdx === q.answer) {
      setFeedback('ok');
      audioSynth.playChime('success');
      onAddPoints(q.points, `Quiz Genio: +${q.points} pt!`);
      window.setTimeout(() => {
        setFeedback(null);
        setIndex((i) => i + 1);
      }, 950);
    } else {
      setFeedback('no');
      audioSynth.playChime('drum');
      window.setTimeout(() => setFeedback(null), 700);
    }
  };

  return (
    <ModalFrame title="Sfida Genio" icon="psychology" onClose={onClose}>
      <div className="text-xs font-mono text-gold-bright">
        Domanda {(index % GENIUS_QUIZ.length) + 1} / {GENIUS_QUIZ.length} · +{q.points} pt
      </div>
      <p className="font-display text-headline-sm text-ink-light m-0">{q.q}</p>
      <div className="flex flex-col gap-2">
        {q.options.map((opt, idx) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleAnswer(idx)}
            className={`engrave-3d-dark rounded-xl py-2.5 px-3 font-label text-label-md text-left cursor-pointer transition-colors ${
              feedback === 'ok' && idx === q.answer
                ? 'bg-emerald-live text-on-emerald-live'
                : 'bg-tile-slate hover:bg-tile-slate-hover text-ink-light'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {feedback === 'ok' && (
        <div className="text-xs font-label text-emerald-live text-center">
          Risposta esatta! Ottimo lavoro Leo!
        </div>
      )}
      {feedback === 'no' && (
        <div className="text-xs font-label text-crimson-cta text-center">
          Quasi! Riprova ancora!
        </div>
      )}
    </ModalFrame>
  );
}

export function ParentLockModal({
  open,
  minutesUsed,
  dailyLimit,
  onChangeLimit,
  onResetTimer,
  onOpenInfo,
  onClose,
}: {
  open: boolean;
  minutesUsed: number;
  dailyLimit: number;
  onChangeLimit: (val: number) => void;
  onResetTimer: () => void;
  onOpenInfo: () => void;
  onClose: () => void;
}) {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);

  if (!open) return null;

  const submitPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1234') {
      setUnlocked(true);
      setError(false);
      audioSynth.playChime('success');
    } else {
      setError(true);
      audioSynth.playChime('drum');
    }
  };

  const handleClose = () => {
    setUnlocked(false);
    setPin('');
    setError(false);
    onClose();
  };

  return (
    <ModalFrame title="Controllo Genitori" icon="lock" onClose={handleClose}>
      {!unlocked ? (
        <form onSubmit={submitPin} className="flex flex-col gap-3">
          <p className="font-body text-body-sm text-dark-on-surface m-0">
            Inserisci il PIN genitori per gestire il limite giornaliero e la sicurezza. (PIN predefinito: <span className="font-mono text-gold-bright">1234</span>)
          </p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
            className="w-full rounded-xl bg-tile-slate border border-gold-frame px-4 py-2.5 text-center font-mono text-headline-md tracking-[0.5em] text-ink-light focus:outline-none focus:border-gold-bright"
          />
          {error && (
            <span className="text-xs font-label text-crimson-cta text-center">
              PIN non corretto. Riprova.
            </span>
          )}
          <button
            type="submit"
            className="glass-pill rounded-full bg-gold-bright text-ink-dark py-2 font-label text-label-sm cursor-pointer"
          >
            Sblocca Pannello
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="rounded-xl bg-tile-slate border border-gold-frame/40 p-3 flex items-center justify-between">
            <span className="font-label text-label-sm text-dark-on-surface">Tempo usato oggi</span>
            <span className="font-mono text-title-md text-gold-bright tabular-nums">
              {minutesUsed}m / {dailyLimit}m
            </span>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-ink-light">
              Limite schermo giornaliero ({dailyLimit} minuti)
            </span>
            <input
              type="range"
              min={30}
              max={180}
              step={15}
              value={dailyLimit}
              onChange={(e) => onChangeLimit(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>

          <button
            type="button"
            onClick={() => {
              onResetTimer();
              audioSynth.playChime('pop');
            }}
            className="engrave-3d-dark rounded-full bg-tile-slate hover:bg-tile-slate-hover text-ink-light py-2 font-label text-label-sm cursor-pointer"
          >
            Azzera timer giornaliero
          </button>

          <button
            type="button"
            onClick={() => {
              handleClose();
              onOpenInfo();
            }}
            className="glass-pill-soft rounded-full bg-sky-action text-on-sky-action py-2 font-label text-label-sm cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              info
            </span>
            <span>Informazioni App</span>
          </button>
        </div>
      )}
    </ModalFrame>
  );
}

export function CallParentsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [calling, setCalling] = useState<'Mamma' | 'Papà' | null>(null);

  if (!open) return null;

  return (
    <ModalFrame
      title="Chiama Mamma o Papà"
      icon="call"
      onClose={() => {
        setCalling(null);
        onClose();
      }}
    >
      {calling ? (
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-live text-on-emerald-live animate-pulse shadow-xl">
            <span className="material-symbols-outlined text-display-lg" aria-hidden="true">
              call
            </span>
          </div>
          <div className="font-display text-headline-md text-ink-light">
            Chiamata a {calling}...
          </div>
          <button
            type="button"
            onClick={() => setCalling(null)}
            className="glass-pill rounded-full bg-crimson-cta text-on-crimson-cta px-6 py-2 font-label text-label-sm cursor-pointer"
          >
            Termina
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {(['Mamma', 'Papà'] as const).map((person) => (
            <button
              key={person}
              type="button"
              onClick={() => {
                setCalling(person);
                audioSynth.playChime('sparkle');
              }}
              className="engrave-3d-dark rounded-2xl bg-tile-slate hover:bg-tile-slate-hover p-4 flex flex-col items-center gap-2 cursor-pointer"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-live text-on-emerald-live">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  call
                </span>
              </span>
              <span className="font-display text-title-md text-ink-light">{person}</span>
            </button>
          ))}
        </div>
      )}
    </ModalFrame>
  );
}

export function PassportStopModal({
  stop,
  alreadyStamped,
  onStamp,
  onClose,
}: {
  stop: PassportStop | null;
  alreadyStamped: boolean;
  onStamp: (id: string) => void;
  onClose: () => void;
}) {
  const [wrong, setWrong] = useState(false);

  if (!stop) return null;

  const choose = (idx: number) => {
    if (idx === stop.answerIndex) {
      audioSynth.playChime('success');
      onStamp(stop.id);
      setWrong(false);
    } else {
      audioSynth.playChime('drum');
      setWrong(true);
    }
  };

  return (
    <ModalFrame title={`Passaporto: ${stop.name}`} icon={stop.icon} onClose={onClose}>
      <p className="font-body text-body-sm text-dark-on-surface m-0 leading-relaxed">
        {stop.fact}
      </p>

      {alreadyStamped ? (
        <div className="rounded-xl bg-emerald-live/20 border border-emerald-live p-3 flex items-center justify-center gap-2 font-label text-label-md text-emerald-live">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            verified
          </span>
          <span>Timbro conquistato!</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="font-display text-title-sm text-gold-bright">{stop.question}</div>
          {stop.options.map((opt, idx) => (
            <button
              key={opt}
              type="button"
              onClick={() => choose(idx)}
              className="engrave-3d-dark rounded-xl bg-tile-slate hover:bg-tile-slate-hover text-ink-light py-2 px-3 text-left font-label text-label-sm cursor-pointer"
            >
              {opt}
            </button>
          ))}
          {wrong && (
            <span className="text-xs font-label text-crimson-cta text-center">
              Riprova! Leggi bene il fatto sopra.
            </span>
          )}
        </div>
      )}
    </ModalFrame>
  );
}

export function InfoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <ModalFrame title="Mobile Kid Launcher" icon="info" onClose={onClose}>
      <p className="font-body text-body-sm text-dark-on-surface m-0 leading-relaxed">
        Home Launcher interattivo pensato per bambini (fascia 8+ anni) con giochi sicuri, mini-mixer audio Boombox 3D, studio disegno, quaderno, diario, assistente Moby e controllo genitori protetto da PIN.
      </p>
      <div className="rounded-xl bg-tile-slate border border-gold-frame/40 p-3 text-xs font-body text-dark-on-surface">
        I progressi (punti, timbri passaporto, app fissate, diario e quaderno) vengono salvati automaticamente sul dispositivo.
      </div>
    </ModalFrame>
  );
}

export function SideMenuDrawer({
  open,
  t,
  onClose,
  onOpenApp,
  onOpenParentLock,
  onOpenAvatarStudio,
  onOpenInfo,
  onOpenCall,
}: {
  open: boolean;
  t: Translations;
  onClose: () => void;
  onOpenApp: (id: MiniAppId) => void;
  onOpenParentLock: () => void;
  onOpenAvatarStudio: () => void;
  onOpenInfo: () => void;
  onOpenCall: () => void;
}) {
  if (!open) return null;

  const actions = [
    { label: 'Disegno', icon: 'palette', onClick: () => onOpenApp('disegno') },
    { label: 'Quaderno', icon: 'menu_book', onClick: () => onOpenApp('quaderno') },
    { label: 'Musica', icon: 'music_note', onClick: () => onOpenApp('musica') },
    { label: 'Tastiera', icon: 'dialpad', onClick: () => onOpenApp('tastiera') },
    { label: 'Personalizza Leo', icon: 'checkroom', onClick: onOpenAvatarStudio },
    { label: 'Info App', icon: 'info', onClick: onOpenInfo },
    { label: 'Controllo Genitori', icon: 'lock', onClick: onOpenParentLock },
    { label: t.callParents, icon: 'call', onClick: onOpenCall },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="absolute inset-0 bg-dark-background/70 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-64 max-w-[82vw] h-full bg-card-slate border-r-2 border-gold-frame p-4 flex flex-col gap-3 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold-frame/40 pb-3">
          <span className="font-display text-headline-sm text-gold-bright">Mobile Kid Menu</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi menu"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <nav className="flex flex-col gap-2">
          {actions.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                onClose();
                item.onClick();
              }}
              className="engrave-3d-dark rounded-xl bg-tile-slate hover:bg-tile-slate-hover px-3 py-2.5 flex items-center gap-2.5 text-ink-light font-label text-label-md cursor-pointer text-left"
            >
              <span className="material-symbols-outlined text-title-md text-gold-bright" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>
    </div>
  );
}
