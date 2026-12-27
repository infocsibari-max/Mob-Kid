import { useRef, useState } from 'react';
import { ASSETS } from '../data/launcherData';
import {
  computeFitFromBiometrics,
  DEFAULT_BIOMETRICS,
  DEFAULT_GLASSES_FIT,
  deriveBiometricsFromFit,
  type BiometricLandmarks,
  type BiometricPoint,
  type GlassesFit,
} from './AnchoredAvatar';
import { AvatarGlassesSvg, type GlassesStyleId } from './AvatarGlasses';
import { audioSynth } from '../utils/audioSynth';

type DragHandle = 'leftEye' | 'rightEye' | 'noseBridge' | 'widthLeft' | 'widthRight';
type PlacementStep = 0 | 1 | 2 | 3 | 4; // 0 = done/edit mode, 1..4 = click-to-create steps

interface BiometricFaceCalibratorProps {
  glassesStyle: GlassesStyleId;
  glassesFit: GlassesFit;
  magicFilter?: boolean;
  onChangeFit: (next: GlassesFit) => void;
}

const IMAGE_HEIGHT_PX = 520;
const VIEWPORT_HEIGHT_PX = 256;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function BiometricFaceCalibrator({
  glassesStyle,
  glassesFit,
  magicFilter = false,
  onChangeFit,
}: BiometricFaceCalibratorProps) {
  const imageBoxRef = useRef<HTMLDivElement>(null);
  const [draggingHandle, setDraggingHandle] = useState<DragHandle | null>(null);
  const [ghostLens, setGhostLens] = useState(true);
  const [focusY, setFocusY] = useState(() => clamp(glassesFit.y, 14, 38));

  // Guided click-to-create geometry points state
  const [step, setStep] = useState<PlacementStep>(0);
  const [draftLeft, setDraftLeft] = useState<BiometricPoint | null>(null);
  const [draftRight, setDraftRight] = useState<BiometricPoint | null>(null);
  const [draftNose, setDraftNose] = useState<BiometricPoint | null>(null);
  const [hoverPt, setHoverPt] = useState<BiometricPoint | null>(null);

  const bio = deriveBiometricsFromFit(glassesFit);
  const isPlacing = step >= 1;

  const commitBio = (nextBio: BiometricLandmarks) => {
    onChangeFit(computeFitFromBiometrics(nextBio));
  };

  const toPercentPoint = (clientX: number, clientY: number): BiometricPoint | null => {
    const el = imageBoxRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: Number(clamp(((clientX - rect.left) / rect.width) * 100, 8, 92).toFixed(1)),
      y: Number(clamp(((clientY - rect.top) / rect.height) * 100, 4, 66).toFixed(1)),
    };
  };

  const handleFaceClick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPlacing) return;
    const pt = toPercentPoint(e.clientX, e.clientY);
    if (!pt) return;

    if (step === 1) {
      setDraftLeft(pt);
      setStep(2);
      audioSynth.playChime('pop');
    } else if (step === 2 && draftLeft) {
      // Automatically order left/right regardless of which eye the user clicked first
      const orderedLeft = pt.x < draftLeft.x ? pt : draftLeft;
      const orderedRight = pt.x < draftLeft.x ? draftLeft : pt;
      const safeRight: BiometricPoint =
        orderedRight.x - orderedLeft.x < 5
          ? { x: Number(clamp(orderedLeft.x + 8, 22, 86).toFixed(1)), y: orderedRight.y }
          : orderedRight;
      setDraftLeft(orderedLeft);
      setDraftRight(safeRight);
      setStep(3);
      audioSynth.playChime('pop');
    } else if (step === 3 && draftLeft && draftRight) {
      setDraftNose(pt);
      setStep(4);
      audioSynth.playChime('pop');
    } else if (step === 4 && draftLeft && draftRight && draftNose) {
      // Measure eye width from distance to the nearest eye pupil
      const distL = Math.abs(pt.x - draftLeft.x);
      const distR = Math.abs(pt.x - draftRight.x);
      const halfWidth = Math.min(distL, distR);
      const eyeWidth = Number(clamp(halfWidth * 2, 6, 22).toFixed(1));

      commitBio({
        leftEye: draftLeft,
        rightEye: draftRight,
        noseBridge: draftNose,
        eyeWidth,
      });
      setStep(0);
      setDraftLeft(null);
      setDraftRight(null);
      setDraftNose(null);
      setHoverPt(null);
      setGhostLens(false);
      audioSynth.playChime('success');
    }
  };

  const applyHandleAtClientPoint = (handle: DragHandle, clientX: number, clientY: number) => {
    const pt = toPercentPoint(clientX, clientY);
    if (!pt) return;

    if (handle === 'leftEye') {
      commitBio({
        ...bio,
        leftEye: {
          x: Number(clamp(pt.x, 14, bio.rightEye.x - 6).toFixed(1)),
          y: Number(clamp(pt.y, 5, 60).toFixed(1)),
        },
      });
    } else if (handle === 'rightEye') {
      commitBio({
        ...bio,
        rightEye: {
          x: Number(clamp(pt.x, bio.leftEye.x + 6, 86).toFixed(1)),
          y: Number(clamp(pt.y, 5, 60).toFixed(1)),
        },
      });
    } else if (handle === 'noseBridge') {
      commitBio({
        ...bio,
        noseBridge: {
          x: Number(clamp(pt.x, 18, 82).toFixed(1)),
          y: Number(clamp(pt.y, 6, 62).toFixed(1)),
        },
      });
    } else if (handle === 'widthLeft') {
      const nextWidth = clamp(Math.abs(bio.leftEye.x - pt.x) * 2, 6, 22);
      commitBio({ ...bio, eyeWidth: Number(nextWidth.toFixed(1)) });
    } else if (handle === 'widthRight') {
      const nextWidth = clamp(Math.abs(pt.x - bio.rightEye.x) * 2, 6, 22);
      commitBio({ ...bio, eyeWidth: Number(nextWidth.toFixed(1)) });
    }
  };

  const startDrag = (handle: DragHandle) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingHandle(handle);
    applyHandleAtClientPoint(handle, e.clientX, e.clientY);
  };

  const moveDrag = (handle: DragHandle) => (e: React.PointerEvent<HTMLButtonElement>) => {
    if (draggingHandle !== handle) return;
    e.stopPropagation();
    applyHandleAtClientPoint(handle, e.clientX, e.clientY);
  };

  const endDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingHandle) return;
    e.stopPropagation();
    setDraggingHandle(null);
  };

  const startNewPoints = () => {
    setDraftLeft(null);
    setDraftRight(null);
    setDraftNose(null);
    setHoverPt(null);
    setStep(1);
    audioSynth.playChime('pop');
  };

  const levelEyes = () => {
    const avgY = Number(((bio.leftEye.y + bio.rightEye.y) / 2).toFixed(1));
    commitBio({
      ...bio,
      leftEye: { ...bio.leftEye, y: avgY },
      rightEye: { ...bio.rightEye, y: avgY },
    });
    audioSynth.playChime('pop');
  };

  const resetAll = () => {
    onChangeFit(DEFAULT_GLASSES_FIT);
    setFocusY(DEFAULT_BIOMETRICS.leftEye.y);
    setStep(0);
    setDraftLeft(null);
    setDraftRight(null);
    setDraftNose(null);
    audioSynth.playChime('pop');
  };

  const imageTopPx = Math.round(VIEWPORT_HEIGHT_PX * 0.48 - (focusY / 100) * IMAGE_HEIGHT_PX);

  // Active points rendered (draft points during click-to-create, saved bio points otherwise)
  const visLeft = isPlacing ? draftLeft : bio.leftEye;
  const visRight = isPlacing ? draftRight : bio.rightEye;
  const visNose = isPlacing ? draftNose : bio.noseBridge;

  const leftOuterX = clamp(bio.leftEye.x - bio.eyeWidth / 2, 4, 96);
  const rightOuterX = clamp(bio.rightEye.x + bio.eyeWidth / 2, 4, 96);
  const midY = visLeft && visRight ? (visLeft.y + visRight.y) / 2 : bio.leftEye.y;

  const stepPrompt: Record<PlacementStep, string> = {
    0: 'Trascina i punti sul volto o clicca "Crea punti"',
    1: '1/4 · Clicca sul centro dell’occhio sinistro',
    2: '2/4 · Clicca sul centro dell’occhio destro',
    3: '3/4 · Clicca sul ponte del naso',
    4: '4/4 · Clicca sul bordo esterno di un occhio (ampiezza)',
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Clean Large Face Canvas for Direct Geometric Point Anchoring */}
      <div
        className={`relative rounded-xl border-2 overflow-hidden bg-[#0B1724] transition-colors ${
          isPlacing ? 'border-sky-action cursor-crosshair' : 'border-gold-frame/60'
        } ${magicFilter ? 'saturate-150 contrast-110' : ''}`}
        style={{ height: `${VIEWPORT_HEIGHT_PX}px` }}
        onPointerDown={handleFaceClick}
        onPointerMove={(e) => {
          if (!isPlacing) return;
          setHoverPt(toPercentPoint(e.clientX, e.clientY));
        }}
        onPointerLeave={() => setHoverPt(null)}
      >
        <div
          ref={imageBoxRef}
          className="absolute left-1/2 -translate-x-1/2 inline-block leading-none z-10"
          style={{
            height: `${IMAGE_HEIGHT_PX}px`,
            top: `${imageTopPx}px`,
          }}
        >
          <img
            src={ASSETS.leoAvatar}
            alt="Volto di Leo per creare i punti di ancoraggio"
            referrerPolicy="no-referrer"
            draggable={false}
            className="block h-full w-auto max-w-none select-none"
          />

          {/* Live Glasses Overlay (hidden while placing points so face stays completely clear) */}
          {!isPlacing && (
            <div
              style={{
                left: `${glassesFit.x}%`,
                top: `${glassesFit.y}%`,
                width: `${glassesFit.scale}%`,
                transform: `translate(-50%, -50%) rotate(${glassesFit.rotate}deg)`,
              }}
              className={`pointer-events-none absolute z-10 origin-center transition-opacity duration-150 ${
                ghostLens ? 'opacity-40' : 'opacity-100'
              }`}
            >
              <AvatarGlassesSvg
                styleId={glassesStyle}
                uid="biometric-calibrator"
                className="block w-full h-auto overflow-visible drop-shadow-[0_3px_5px_rgba(9,13,22,0.75)]"
              />
            </div>
          )}

          {/* Crisp Geometric Connecting Lines */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Horizontal Eye Axis */}
            {visLeft && visRight && (
              <line
                x1={isPlacing ? visLeft.x : leftOuterX}
                y1={visLeft.y}
                x2={isPlacing ? visRight.x : rightOuterX}
                y2={visRight.y}
                stroke="#38BDF8"
                strokeWidth="1.5"
                opacity="0.92"
                vectorEffect="non-scaling-stroke"
              />
            )}

            {/* Live Rubber-Band Line during Step 2 */}
            {step === 2 && draftLeft && hoverPt && (
              <line
                x1={draftLeft.x}
                y1={draftLeft.y}
                x2={hoverPt.x}
                y2={hoverPt.y}
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                opacity="0.75"
                vectorEffect="non-scaling-stroke"
              />
            )}

            {/* Nasal Geometry Triangle */}
            {visLeft && visRight && visNose && (
              <>
                <line
                  x1={visNose.x}
                  y1={Math.max(4, midY - 10)}
                  x2={visNose.x}
                  y2={Math.min(62, visNose.y + 10)}
                  stroke="#FCD34D"
                  strokeWidth="1.1"
                  strokeDasharray="3 2.5"
                  opacity="0.82"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={visLeft.x}
                  y1={visLeft.y}
                  x2={visNose.x}
                  y2={visNose.y}
                  stroke="#FCD34D"
                  strokeWidth="1.2"
                  opacity="0.8"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={visRight.x}
                  y1={visRight.y}
                  x2={visNose.x}
                  y2={visNose.y}
                  stroke="#FCD34D"
                  strokeWidth="1.2"
                  opacity="0.8"
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}

            {/* Live Eye-Width Caliper Preview during Step 4 */}
            {step === 4 && draftLeft && draftRight && hoverPt && (
              <>
                <line
                  x1={draftLeft.x - Math.min(Math.abs(hoverPt.x - draftLeft.x), Math.abs(hoverPt.x - draftRight.x))}
                  y1={draftLeft.y - 3.6}
                  x2={draftLeft.x - Math.min(Math.abs(hoverPt.x - draftLeft.x), Math.abs(hoverPt.x - draftRight.x))}
                  y2={draftLeft.y + 3.6}
                  stroke="#10B981"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={draftRight.x + Math.min(Math.abs(hoverPt.x - draftLeft.x), Math.abs(hoverPt.x - draftRight.x))}
                  y1={draftRight.y - 3.6}
                  x2={draftRight.x + Math.min(Math.abs(hoverPt.x - draftLeft.x), Math.abs(hoverPt.x - draftRight.x))}
                  y2={draftRight.y + 3.6}
                  stroke="#10B981"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}

            {/* Outer Eye-Width Calipers (Edit Mode) */}
            {!isPlacing && (
              <>
                <line
                  x1={leftOuterX}
                  y1={bio.leftEye.y - 3.6}
                  x2={leftOuterX}
                  y2={bio.leftEye.y + 3.6}
                  stroke="#10B981"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1={rightOuterX}
                  y1={bio.rightEye.y - 3.6}
                  x2={rightOuterX}
                  y2={bio.rightEye.y + 3.6}
                  stroke="#10B981"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </>
            )}
          </svg>

          {/* Left Eye Pupil Point */}
          {visLeft && (
            <button
              type="button"
              aria-label="Punto occhio sinistro"
              onPointerDown={isPlacing ? undefined : startDrag('leftEye')}
              onPointerMove={isPlacing ? undefined : moveDrag('leftEye')}
              onPointerUp={isPlacing ? undefined : endDrag}
              onPointerCancel={() => setDraggingHandle(null)}
              style={{
                left: `${visLeft.x}%`,
                top: `${visLeft.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute z-30 h-6 w-6 rounded-full flex items-center justify-center touch-none ${
                isPlacing
                  ? 'pointer-events-none ring-2 ring-sky-action bg-sky-action/30'
                  : 'cursor-grab active:cursor-grabbing ring-2 ring-sky-action bg-sky-action/20 shadow-[0_0_10px_rgba(56,189,248,0.85)]'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-sky-action border border-ink-dark" />
            </button>
          )}

          {/* Right Eye Pupil Point */}
          {visRight && (
            <button
              type="button"
              aria-label="Punto occhio destro"
              onPointerDown={isPlacing ? undefined : startDrag('rightEye')}
              onPointerMove={isPlacing ? undefined : moveDrag('rightEye')}
              onPointerUp={isPlacing ? undefined : endDrag}
              onPointerCancel={() => setDraggingHandle(null)}
              style={{
                left: `${visRight.x}%`,
                top: `${visRight.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute z-30 h-6 w-6 rounded-full flex items-center justify-center touch-none ${
                isPlacing
                  ? 'pointer-events-none ring-2 ring-sky-action bg-sky-action/30'
                  : 'cursor-grab active:cursor-grabbing ring-2 ring-sky-action bg-sky-action/20 shadow-[0_0_10px_rgba(56,189,248,0.85)]'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-sky-action border border-ink-dark" />
            </button>
          )}

          {/* Nose Bridge Diamond Point */}
          {visNose && (
            <button
              type="button"
              aria-label="Punto ponte del naso"
              onPointerDown={isPlacing ? undefined : startDrag('noseBridge')}
              onPointerMove={isPlacing ? undefined : moveDrag('noseBridge')}
              onPointerUp={isPlacing ? undefined : endDrag}
              onPointerCancel={() => setDraggingHandle(null)}
              style={{
                left: `${visNose.x}%`,
                top: `${visNose.y}%`,
                transform: 'translate(-50%, -50%) rotate(45deg)',
              }}
              className={`absolute z-30 h-4.5 w-4.5 rounded-[3px] flex items-center justify-center touch-none ${
                isPlacing
                  ? 'pointer-events-none ring-2 ring-gold-bright bg-gold-bright/35'
                  : 'cursor-grab active:cursor-grabbing ring-2 ring-gold-bright bg-gold-bright/25 shadow-[0_0_10px_rgba(252,211,77,0.9)]'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold-bright border border-ink-dark" />
            </button>
          )}

          {/* Outer Eye-Width Handles (Draggable in Edit Mode) */}
          {!isPlacing && (
            <>
              <button
                type="button"
                aria-label="Ampiezza occhio sinistro"
                onPointerDown={startDrag('widthLeft')}
                onPointerMove={moveDrag('widthLeft')}
                onPointerUp={endDrag}
                onPointerCancel={() => setDraggingHandle(null)}
                style={{
                  left: `${leftOuterX}%`,
                  top: `${bio.leftEye.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-30 h-6 w-3.5 rounded-full bg-emerald-live border border-ink-dark flex items-center justify-center touch-none cursor-ew-resize shadow-[0_0_8px_rgba(16,185,129,0.8)]"
              >
                <span className="h-2.5 w-0.5 rounded-full bg-on-emerald-live" />
              </button>
              <button
                type="button"
                aria-label="Ampiezza occhio destro"
                onPointerDown={startDrag('widthRight')}
                onPointerMove={moveDrag('widthRight')}
                onPointerUp={endDrag}
                onPointerCancel={() => setDraggingHandle(null)}
                style={{
                  left: `${rightOuterX}%`,
                  top: `${bio.rightEye.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-30 h-6 w-3.5 rounded-full bg-emerald-live border border-ink-dark flex items-center justify-center touch-none cursor-ew-resize shadow-[0_0_8px_rgba(16,185,129,0.8)]"
              >
                <span className="h-2.5 w-0.5 rounded-full bg-on-emerald-live" />
              </button>
            </>
          )}

          {/* Live Cursor Target Crosshair during click-to-create mode */}
          {isPlacing && hoverPt && (
            <span
              className="pointer-events-none absolute z-40 h-5 w-5 rounded-full border-2 border-white/90 shadow-[0_0_8px_rgba(56,189,248,0.9)]"
              style={{
                left: `${hoverPt.x}%`,
                top: `${hoverPt.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          )}
        </div>

        {/* Minimal Bottom Instruction Pill inside the Face Frame */}
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 z-40 flex justify-center">
          <span
            className={`rounded-full px-3 py-1 font-label text-[10px] leading-none text-center shadow-lg ${
              isPlacing
                ? 'bg-sky-action text-on-sky-action font-extrabold'
                : 'bg-ink-dark/82 border border-gold-frame/45 text-ink-light'
            }`}
          >
            {stepPrompt[step]}
          </span>
        </div>
      </div>

      {/* Minimal Action Row below Face Canvas */}
      <div className="flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={isPlacing ? () => setStep(0) : startNewPoints}
          className={`flex-1 rounded-full py-1.5 px-3 font-label text-[10px] flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
            isPlacing
              ? 'bg-crimson-cta text-on-crimson-cta border-ink-light/30'
              : 'bg-sky-action text-on-sky-action border-ink-dark/30 hover:brightness-105'
          }`}
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            {isPlacing ? 'close' : 'add_location_alt'}
          </span>
          <span>{isPlacing ? 'Annulla' : 'Crea punti sul volto'}</span>
        </button>

        {!isPlacing && (
          <>
            <button
              type="button"
              onClick={() => {
                setGhostLens((v) => !v);
                audioSynth.playChime('pop');
              }}
              aria-pressed={ghostLens}
              className={`rounded-full py-1.5 px-2.5 font-label text-[10px] flex items-center gap-1 cursor-pointer border ${
                ghostLens
                  ? 'bg-tile-slate-hover border-sky-action text-sky-action'
                  : 'bg-tile-slate border-gold-frame/35 text-ink-light'
              }`}
              title="Rendi semitrasparenti le lenti per vedere bene gli occhi"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                {ghostLens ? 'visibility' : 'eyeglasses'}
              </span>
              <span>{ghostLens ? 'Occhi' : 'Lenti'}</span>
            </button>
            <button
              type="button"
              onClick={levelEyes}
              className="rounded-full bg-tile-slate hover:bg-tile-slate-hover border border-gold-frame/35 py-1.5 px-2.5 font-label text-[10px] text-gold-bright cursor-pointer"
              title="Allinea gli occhi in orizzontale"
            >
              Livella
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-full bg-card-slate hover:bg-tile-slate-hover py-1.5 px-2 font-label text-[10px] text-dark-on-surface cursor-pointer"
              aria-label="Ripristina punti"
              title="Ripristina"
            >
              <span className="material-symbols-outlined text-[14px] block" aria-hidden="true">
                restart_alt
              </span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
