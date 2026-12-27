import type { LangCode, Translations } from '../data/launcherData';

const LANGS: LangCode[] = ['IT', 'DE', 'FR', 'EN', 'ES'];

interface HeaderBarProps {
  lang: LangCode;
  t: Translations;
  onChangeLang: (lang: LangCode) => void;
  onOpenMenu: () => void;
  onOpenParentLock: () => void;
}

export function HeaderBar({
  lang,
  t,
  onChangeLang,
  onOpenMenu,
  onOpenParentLock,
}: HeaderBarProps) {
  return (
    <header className="px-gutter-xs pt-gutter-xs flex items-center justify-between gap-gutter-xs">
      <div className="flex items-center gap-gutter-xs min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Apri menu"
          className="glass-pill-soft flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-light text-ink-dark cursor-pointer transition-transform duration-state-change ease-state-change hover:scale-105 active:translate-y-0.5"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            menu
          </span>
        </button>
        <div className="engrave-3d-dark rounded-full bg-tile-slate px-2 py-1 leading-none min-w-0 flex items-center gap-1">
          <span className="font-display font-bold text-[10px] leading-none text-ink-light whitespace-nowrap">
            {t.greeting}
          </span>
          <span className="font-label font-bold text-[7px] leading-none text-dark-on-surface whitespace-nowrap hidden sm:inline">
            {t.ageBadge}
          </span>
          <span className="material-symbols-outlined text-[11px] text-gold-bright shrink-0" aria-hidden="true">
            auto_awesome
          </span>
        </div>
      </div>

      {/* Language Switcher + Parent Lock */}
      <div className="flex items-center gap-gutter-xs shrink-0">
        <div className="engrave-3d-dark flex items-center gap-0.5 rounded-full bg-tile-slate p-0.5">
          {LANGS.map((code) => {
            const active = code === lang;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`rounded-full px-gutter-xs py-0.5 font-label text-label-sm cursor-pointer transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-action text-on-sky-action'
                    : 'bg-ink-light text-ink-dark hover:bg-sky-action/30'
                }`}
              >
                <span>{code}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onOpenParentLock}
          aria-label="Controllo genitori"
          className="glass-pill-soft flex h-7 w-7 items-center justify-center rounded-full bg-crimson-cta text-on-crimson-cta cursor-pointer transition-transform duration-state-change ease-state-change hover:brightness-110 active:translate-y-0.5"
        >
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            lock
          </span>
        </button>
      </div>
    </header>
  );
}
