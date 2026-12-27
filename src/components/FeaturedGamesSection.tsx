import { ASSETS, type Translations } from '../data/launcherData';

interface FeaturedGamesSectionProps {
  t: Translations;
  onLaunchGame: (slug: string) => void;
}

export function FeaturedGamesSection({ t, onLaunchGame }: FeaturedGamesSectionProps) {
  return (
    <section className="flex flex-col gap-gutter-sm" aria-label={t.featuredGames}>
      <div className="flex items-center justify-between px-gutter-xs">
        <h2 className="engrave-3d-dark inline-flex items-center gap-gutter-xs rounded-full bg-tile-slate px-gutter-sm py-0.5 font-display text-title-md text-gold-bright">
          <span>{t.featuredGames}</span>
          <span className="material-symbols-outlined text-title-md text-gold-bright" aria-hidden="true">
            auto_awesome
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-gutter-md items-stretch">
        <button
          type="button"
          onClick={() => onLaunchGame('park-skate')}
          className="glass-card rounded-xl bg-tile-slate p-gutter-sm flex flex-col gap-gutter-sm hover:bg-tile-slate-hover transition-transform duration-state-change hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-left"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-xl gold-engraved-3d animate-arcade-glow bg-[#0B101B]">
            <div className="h-full w-full animate-arcade-flip-a">
              <img
                src={ASSETS.parkSkateLogo}
                alt="Park Skate Arcade — Logo 3D Luxury"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover scale-[1.12]"
              />
            </div>
            <span className="arcade-sheen" aria-hidden="true" />
            <span className="absolute top-gutter-xs right-gutter-xs inline-flex items-center gap-gutter-xs rounded-full bg-gold-bright text-ink-dark px-gutter-sm py-gutter-xs font-label text-label-sm shadow-md">
              <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                play_arrow
              </span>
              <span>PLAY</span>
            </span>
          </div>
          <span className="font-display text-title-sm text-gold-bright text-center w-full">
            Park Skate Arcade
          </span>
        </button>

        <button
          type="button"
          onClick={() => onLaunchGame('flipper')}
          className="glass-card rounded-xl bg-tile-slate p-gutter-sm flex flex-col gap-gutter-sm hover:bg-tile-slate-hover transition-transform duration-state-change hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-left"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-xl gold-engraved-3d animate-arcade-glow bg-[#161922]">
            <div className="h-full w-full animate-arcade-flip-b p-1">
              <img
                src={ASSETS.flipperLogo}
                alt="Arcade Flipper — Logo 3D Luxury"
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain rounded-lg"
              />
            </div>
            <span className="arcade-sheen" style={{ animationDelay: '-1.7s' }} aria-hidden="true" />
            <span className="absolute top-gutter-xs right-gutter-xs inline-flex items-center gap-gutter-xs rounded-full bg-sky-action text-on-sky-action px-gutter-sm py-gutter-xs font-label text-label-sm shadow-md">
              <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
                play_arrow
              </span>
              <span>PLAY</span>
            </span>
          </div>
          <span className="font-display text-title-sm text-sky-action text-center w-full">
            Arcade Flipper
          </span>
        </button>
      </div>
    </section>
  );
}
