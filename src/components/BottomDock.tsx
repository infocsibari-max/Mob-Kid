import React, { useState } from 'react';
import { ASSETS, type MiniAppId, type Translations } from '../data/launcherData';
import { audioSynth } from '../utils/audioSynth';

export type DockTabId = 'giochi' | 'disegno' | 'quaderno' | 'musica' | 'tastiera';

interface BottomDockProps {
  t: Translations;
  activeTab: DockTabId;
  onSelectTab: (tab: DockTabId) => void;
  onOpenApp: (app: MiniAppId) => void;
  onOpenMenu: () => void;
  onOpenCall: () => void;
}

const TABS: Array<{ id: DockTabId; label: string; icon: string; badgeClass: string }> = [
  { id: 'giochi', label: 'Giochi', icon: 'sports_esports', badgeClass: 'bg-dark-primary-container border border-ink-dark text-dark-on-primary-container' },
  { id: 'disegno', label: 'Disegno', icon: 'palette', badgeClass: 'bg-crimson-cta border border-ink-dark text-on-crimson-cta' },
  { id: 'quaderno', label: 'Quaderno', icon: 'menu_book', badgeClass: 'bg-gold-bright border border-ink-dark text-ink-dark' },
  { id: 'musica', label: 'Musica', icon: 'music_note', badgeClass: 'bg-violet-creative border border-ink-dark text-on-violet-creative' },
  { id: 'tastiera', label: 'Tastiera', icon: 'dialpad', badgeClass: 'bg-emerald-live border border-ink-dark text-on-emerald-live' },
];

export function BottomDock({
  t,
  activeTab,
  onSelectTab,
  onOpenApp,
  onOpenMenu,
  onOpenCall,
}: BottomDockProps) {
  const [catPop, setCatPop] = useState(false);
  const [dragonPop, setDragonPop] = useState(false);

  const handleTabClick = (tab: DockTabId) => {
    audioSynth.playChime('pop');
    onSelectTab(tab);
    if (tab !== 'giochi') {
      onOpenApp(tab);
    }
  };

  return (
    <footer
      className="md:hidden fixed bottom-0 left-1/2 -translate-x-1/2 z-40 w-full max-w-[390px] px-gutter-sm pb-gutter-sm pt-gutter-sm bg-gradient-to-t from-slate-canvas-bottom via-slate-canvas-bottom to-transparent"
      aria-label="Menu rapido permanente mobile"
    >
      <div className="relative pb-gutter-lg">
        <nav
          className="glass-dock relative rounded-t-2xl rounded-b-xl bg-card-slate px-gutter-xs pt-gutter-xs pb-gutter-xl"
          aria-label="Navigazione principale"
        >
          <div className="dock-recess-groove rounded-xl bg-tile-slate px-1 py-gutter-xs flex items-center justify-between gap-0 overflow-visible">
            {TABS.map((tab) => {
              const isActive = tab.id === activeTab;
              return (
                <React.Fragment key={tab.id}>
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => {
                        setCatPop((v) => !v);
                        audioSynth.playChime('pop');
                      }}
                      aria-expanded={catPop}
                      aria-label="Mostra gattino nel dock"
                      className="engrave-3d-dark relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-card-slate text-gold-bright cursor-pointer transition-transform duration-state-change active:scale-95"
                    >
                      <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                        pets
                      </span>
                      <span
                        className={`pointer-events-none absolute bottom-0 left-0 flex h-8 w-8 items-center justify-center rounded-full border border-gold-bright bg-card-slate shadow-lg transition-all duration-surface-enter ease-surface-enter ${
                          catPop ? 'opacity-100 scale-100 -translate-y-8' : 'opacity-0 scale-0 translate-y-2'
                        }`}
                        aria-hidden="true"
                      >
                        <img
                          src={ASSETS.catMascot}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full rounded-full object-cover"
                        />
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleTabClick(tab.id)}
                    className={`flex flex-col items-center gap-0.5 min-w-0 rounded-lg py-0.5 cursor-pointer transition-colors ${
                      isActive ? 'active-carousel-tab px-1' : 'px-0.5'
                    }`}
                  >
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full ${tab.badgeClass}`}>
                      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                        {tab.icon}
                      </span>
                    </span>
                    <span className="font-label font-extrabold text-[10px] leading-tight text-ink-light">
                      {tab.label}
                    </span>
                  </button>

                  {isActive && (
                    <button
                      type="button"
                      onClick={() => {
                        setDragonPop((v) => !v);
                        audioSynth.playChime('drum');
                      }}
                      aria-expanded={dragonPop}
                      aria-label="Mostra draghetto nel dock"
                      className="engrave-3d-dark relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-card-slate text-crimson-cta cursor-pointer transition-transform duration-state-change active:scale-95"
                    >
                      <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                        local_fire_department
                      </span>
                      <span
                        className={`pointer-events-none absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-emerald-live bg-tile-slate shadow-lg transition-all duration-surface-enter ease-surface-enter ${
                          dragonPop ? 'opacity-100 scale-100 -translate-y-8' : 'opacity-0 scale-0 translate-y-2'
                        }`}
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 24 24" className="h-5 w-5">
                          <path
                            d="M20,15 C20,10 16,6 11,6 L13,3 L9,5 L6,3 L7,7 C4,8 3,11 5,14 L3,16 L8,16 C9,19 13,20 16,19 L19,21 L18,17 Z"
                            fill="#10B981"
                            stroke="#0F172A"
                            strokeWidth="1.3"
                            strokeLinejoin="round"
                          />
                          <circle cx="9" cy="9.5" r="1.2" fill="#FCD34D" />
                          <path d="M17,13 L13,11" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
                        </svg>
                      </span>
                    </button>
                  )}
                </React.Fragment>
              );
            })}

            <button
              type="button"
              onClick={() => onOpenApp('gif')}
              className="flex flex-col items-center gap-0.5 min-w-0 rounded-lg px-0.5 py-0.5 cursor-pointer"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-crimson-cta border border-gold-bright text-on-crimson-cta">
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  gif_box
                </span>
              </span>
              <span className="font-label font-extrabold text-[10px] leading-tight text-gold-bright">
                GIF
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenMenu}
              className="flex flex-col items-center gap-0.5 min-w-0 rounded-lg px-0.5 py-0.5 cursor-pointer"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-card-slate border border-ink-dark text-ink-light">
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  expand_less
                </span>
              </span>
              <span className="font-label font-extrabold text-[10px] leading-tight text-ink-light">
                {t.more}
              </span>
            </button>
          </div>
        </nav>

        {/* Overlapping Persistent Crimson Call Mom & Dad Button */}
        <button
          type="button"
          onClick={onOpenCall}
          className="glass-pill-soft absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 flex items-center justify-center gap-gutter-sm rounded-full bg-crimson-cta text-on-crimson-cta py-gutter-xs px-gutter-md cursor-pointer transition-transform duration-state-change ease-state-change hover:brightness-110 active:translate-y-0.5"
        >
          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
            call
          </span>
          <span className="font-title text-title-sm whitespace-nowrap">{t.callParents}</span>
        </button>
      </div>
    </footer>
  );
}
