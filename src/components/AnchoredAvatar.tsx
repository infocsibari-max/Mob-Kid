import { useRef, useState } from 'react';
import { ASSETS } from '../data/launcherData';
import { AvatarGlassesSvg, type GlassesStyleId } from './AvatarGlasses';

export interface BiometricPoint {
  x: number;
  y: number;
}

export interface BiometricLandmarks {
  /** Left eye pupil center (% of avatar image box). */
  leftEye: BiometricPoint;
  /** Right eye pupil center (% of avatar image box). */
  rightEye: BiometricPoint;
  /** Nose bridge anchor where pads rest (% of avatar image box). */
  noseBridge: BiometricPoint;
  /** Single eye horizontal width (% of avatar image width). */
  eyeWidth: number;
}

export interface GlassesFit {
  /** Horizontal center as % of the avatar image width (0-100). */
  x: number;
  /** Vertical center as % of the avatar image height (0-100). */
  y: number;
  /** Glasses width as % of the avatar image width. */
  scale: number;
  /** Rotation in degrees (-20 to 20). */
  rotate: number;
  /** Optional biometric landmark coordinates used to compute the optical fit. */
  biometrics?: BiometricLandmarks;
}

export const DEFAULT_BIOMETRICS: BiometricLandmarks = {
  leftEye: { x: 42.5, y: 22.8 },
  rightEye: { x: 57.5, y: 22.8 },
  noseBridge: { x: 50, y: 24.4 },
  eyeWidth: 11.5,
};

export const DEFAULT_GLASSES_FIT: GlassesFit = {
  x: 50,
  y: 23,
  scale: 35,
  rotate: 0,
  biometrics: DEFAULT_BIOMETRICS,
};

function clampFit(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function computeFitFromBiometrics(bio: BiometricLandmarks): GlassesFit {
  const midX = (bio.leftEye.x + bio.rightEye.x) / 2;
  const midY = (bio.leftEye.y + bio.rightEye.y) / 2;
  const dx = bio.rightEye.x - bio.leftEye.x;
  const dy = bio.rightEye.y - bio.leftEye.y;
  const ipd = Math.hypot(dx, dy);

  const x = Number(clampFit(midX * 0.72 + bio.noseBridge.x * 0.28, 15, 85).toFixed(1));
  const y = Number(clampFit(midY * 0.78 + bio.noseBridge.y * 0.22, 5, 65).toFixed(1));
  const scale = Number(clampFit(ipd * 1.65 + bio.eyeWidth * 0.9, 18, 72).toFixed(1));
  const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const rotate = Number(clampFit(rawAngle, -20, 20).toFixed(1));

  return { x, y, scale, rotate, biometrics: bio };
}

export function deriveBiometricsFromFit(fit: GlassesFit): BiometricLandmarks {
  if (
    fit.biometrics &&
    Number.isFinite(fit.biometrics.leftEye?.x) &&
    Number.isFinite(fit.biometrics.leftEye?.y) &&
    Number.isFinite(fit.biometrics.rightEye?.x) &&
    Number.isFinite(fit.biometrics.rightEye?.y) &&
    Number.isFinite(fit.biometrics.noseBridge?.x) &&
    Number.isFinite(fit.biometrics.noseBridge?.y) &&
    Number.isFinite(fit.biometrics.eyeWidth)
  ) {
    return fit.biometrics;
  }

  const rad = (fit.rotate * Math.PI) / 180;
  const halfIpd = clampFit(fit.scale * 0.214, 4, 18);
  const dx = Math.cos(rad) * halfIpd;
  const dy = Math.sin(rad) * halfIpd;

  return {
    leftEye: {
      x: Number(clampFit(fit.x - dx, 20, 75).toFixed(1)),
      y: Number(clampFit(fit.y - dy - 0.3, 5, 58).toFixed(1)),
    },
    rightEye: {
      x: Number(clampFit(fit.x + dx, 25, 80).toFixed(1)),
      y: Number(clampFit(fit.y + dy - 0.3, 5, 58).toFixed(1)),
    },
    noseBridge: {
      x: Number(clampFit(fit.x, 24, 76).toFixed(1)),
      y: Number(clampFit(fit.y + 1.3, 6, 62).toFixed(1)),
    },
    eyeWidth: Number(clampFit(fit.scale * 0.328, 6, 22).toFixed(1)),
  };
}


interface AnchoredAvatarProps {
  /** CSS height class applied to the image so the wrapper matches its exact rendered box. */
  heightClassName: string;
  showGlasses: boolean;
  glassesStyle: GlassesStyleId;
  glassesFit: GlassesFit;
  uid: string;
  alt: string;
  imgClassName?: string;
  wrapperClassName?: string;
  /** Enable direct drag positioning on the avatar face (used inside Personalizza Leo). */
  editable?: boolean;
  onChangeFit?: (next: GlassesFit) => void;
}

/**
 * Single source of truth for rendering Leo with glasses permanently locked
 * to the avatar image's exact rendered box across every size, zoom, and animation.
 */
export function AnchoredAvatar({
  heightClassName,
  showGlasses,
  glassesStyle,
  glassesFit,
  uid,
  alt,
  imgClassName = '',
  wrapperClassName = '',
  editable = false,
  onChangeFit,
}: AnchoredAvatarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el || !onChangeFit) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = clamp(((clientX - rect.left) / rect.width) * 100, 15, 85);
    const y = clamp(((clientY - rect.top) / rect.height) * 100, 5, 65);
    onChangeFit({
      ...glassesFit,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
    });
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block leading-none ${heightClassName} ${wrapperClassName}`}
    >
      <img
        src={ASSETS.leoAvatar}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        className={`block h-full w-auto max-w-none select-none ${imgClassName}`}
      />

      {showGlasses && (
        <div
          style={{
            left: `${glassesFit.x}%`,
            top: `${glassesFit.y}%`,
            width: `${glassesFit.scale}%`,
            transform: `translate(-50%, -50%) rotate(${glassesFit.rotate}deg)`,
          }}
          onPointerDown={
            editable
              ? (e) => {
                  e.stopPropagation();
                  (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                  setDragging(true);
                  updateFromPointer(e.clientX, e.clientY);
                }
              : undefined
          }
          onPointerMove={
            editable
              ? (e) => {
                  if (!dragging) return;
                  e.stopPropagation();
                  updateFromPointer(e.clientX, e.clientY);
                }
              : undefined
          }
          onPointerUp={
            editable
              ? (e) => {
                  if (!dragging) return;
                  e.stopPropagation();
                  setDragging(false);
                }
              : undefined
          }
          onPointerCancel={editable ? () => setDragging(false) : undefined}
          className={`absolute z-20 origin-center ${
            editable
              ? 'cursor-grab active:cursor-grabbing touch-none ring-1 ring-dashed ring-gold-bright/80 rounded-md'
              : 'pointer-events-none'
          }`}
          title={editable ? 'Trascina per centrare sugli occhi' : undefined}
        >
          <AvatarGlassesSvg
            styleId={glassesStyle}
            uid={uid}
            className="block w-full h-auto overflow-visible drop-shadow-[0_3px_5px_rgba(9,13,22,0.75)]"
          />
        </div>
      )}
    </div>
  );
}
