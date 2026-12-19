import Image from "next/image";
import { useId } from "react";
import type { AvatarConfig } from "../avatar/config";
import type { AccessoryBox, FaceBox, PreparedAccessoryName, PreparedAnimationFrame, PreparedPoseAsset } from "./pose-assets";

const furMatrix: Record<Exclude<AvatarConfig["fur"], "light">, string> = {
  cream: ".30 .59 .11 0 .17 .30 .59 .11 0 .12 .30 .59 .11 0 .08 0 0 0 1 0",
  dark: ".21 .41 .08 0 .04 .21 .41 .08 0 -.04 .21 .41 .08 0 -.08 0 0 0 1 0",
  gray: ".30 .59 .11 0 0 .30 .59 .11 0 0 .30 .59 .11 0 0 0 0 0 1 0",
};

type RenderTarget = Pick<PreparedPoseAsset | PreparedAnimationFrame, "src" | "furMask" | "width" | "height" | "accessoryBoxes"> & {
  faceBox?: FaceBox;
};

type PreparedCharacterProps = {
  asset: RenderTarget;
  config: AvatarConfig;
  className?: string;
  label?: string;
  poseName?: string;
};

function ExpressionOverlay({
  faceBox,
  expression,
  furFilter,
}: {
  faceBox: FaceBox;
  expression: Exclude<AvatarConfig["expression"], "blank">;
  furFilter?: string;
}) {
  const [lx, ly] = faceBox.leftEye;
  const [rx, ry] = faceBox.rightEye;
  const [sx, sy, sw, sh] = faceBox.snout;
  const scx = sx + sw / 2;
  const mouthY = sy + sh * 0.52;

  return (
    <g data-layer="expression" data-expression={expression}>
      {/* Seamlessly cover original dot eyes using the exact fur recolor filter */}
      <g filter={furFilter}>
        <ellipse cx={lx} cy={ly} rx={12} ry={12} fill={faceBox.furColor} />
        <ellipse cx={rx} cy={ry} rx={12} ry={12} fill={faceBox.furColor} />
      </g>
      {expression === "smile" && (
        <>
          <path d={`M ${lx - 11} ${ly + 3} Q ${lx} ${ly - 9} ${lx + 11} ${ly + 3}`} fill="none" stroke="#231e30" strokeWidth={5} strokeLinecap="round" />
          <path d={`M ${rx - 11} ${ry + 3} Q ${rx} ${ry - 9} ${rx + 11} ${ry + 3}`} fill="none" stroke="#231e30" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={lx - 1} cy={ly + 20} rx={12} ry={5.5} fill="rgba(208, 128, 114, 0.56)" />
          <ellipse cx={rx + 1} cy={ry + 20} rx={12} ry={5.5} fill="rgba(208, 128, 114, 0.56)" />
          <path d={`M ${scx - 15} ${mouthY} Q ${scx} ${mouthY + 13} ${scx + 15} ${mouthY}`} fill="none" stroke="#3a292d" strokeWidth={4} strokeLinecap="round" />
        </>
      )}
      {expression === "fun" && (
        <>
          <circle cx={lx} cy={ly} r={11.5} fill="#231e30" />
          <circle cx={lx + 3} cy={ly - 3.5} r={3.6} fill="#ffffff" />
          <circle cx={lx - 3.5} cy={ly + 3.5} r={2} fill="#f2e6ff" />
          <circle cx={rx} cy={ry} r={11.5} fill="#231e30" />
          <circle cx={rx + 3} cy={ry - 3.5} r={3.6} fill="#ffffff" />
          <circle cx={rx - 3.5} cy={ry + 3.5} r={2} fill="#f2e6ff" />
          <ellipse cx={lx - 1} cy={ly + 20} rx={12} ry={5.5} fill="rgba(208, 128, 114, 0.62)" />
          <ellipse cx={rx + 1} cy={ry + 20} rx={12} ry={5.5} fill="rgba(208, 128, 114, 0.62)" />
          <path d={`M ${scx - 15} ${mouthY - 2} Q ${scx} ${mouthY + 20} ${scx + 15} ${mouthY - 2} Z`} fill="#a64a52" stroke="#2d202a" strokeWidth={3} strokeLinejoin="round" />
          <path d={`M ${scx - 8} ${mouthY + 6} Q ${scx} ${mouthY + 15} ${scx + 8} ${mouthY + 6} Z`} fill="#e88a8e" />
        </>
      )}
      {expression === "sleepy" && (
        <>
          <path d={`M ${lx - 11} ${ly - 2} Q ${lx} ${ly + 8} ${lx + 11} ${ly - 2}`} fill="none" stroke="#231e30" strokeWidth={5} strokeLinecap="round" />
          <path d={`M ${rx - 11} ${ry - 2} Q ${rx} ${ry + 8} ${rx + 11} ${ry - 2}`} fill="none" stroke="#231e30" strokeWidth={5} strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

/**
 * Shared complete-pose bear renderer used by both the playground and real gameplay scenes.
 * Preserves original outlines and garments via pose-specific fur masks and pixel-calibrated accessory boxes.
 */
export function PreparedCharacter({ asset, config, className = "prepared-avatar", label, poseName }: PreparedCharacterProps) {
  const baseId = useId().replace(/:/g, "");
  const maskId = `fur-${baseId}-${config.outfit}-${poseName ?? "pose"}`;
  const colorFilterId = `color-${baseId}-${config.fur}`;
  const accessory = config.accessory !== "none" ? (config.accessory as PreparedAccessoryName) : null;
  const box: AccessoryBox | null = accessory ? asset.accessoryBoxes[accessory] ?? null : null;
  const showExpressionOverlay = Boolean(asset.faceBox && config.expression !== "blank");

  return (
    <svg
      className={className}
      viewBox={`0 0 ${asset.width} ${asset.height}`}
      role="img"
      aria-label={label ?? `ตัวละครหมี ${config.outfit}${poseName ? ` ${poseName}` : ""} ${config.fur} ${config.accessory}`}
      data-prepared-outfit={config.outfit}
      data-prepared-fur={config.fur}
      data-prepared-expression={config.expression}
      data-prepared-accessory={config.accessory}
      data-prepared-pose={poseName}
      data-face-box={showExpressionOverlay && asset.faceBox ? JSON.stringify(asset.faceBox) : undefined}
    >
      <defs>
        {config.fur !== "light" && (
          <>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={asset.width} height={asset.height}>
              <image href={asset.furMask} width={asset.width} height={asset.height} />
            </mask>
            <filter id={colorFilterId} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={furMatrix[config.fur]} />
            </filter>
          </>
        )}
      </defs>
      <image href={asset.src} width={asset.width} height={asset.height} />
      {config.fur !== "light" && (
        <image
          data-layer="fur"
          href={asset.src}
          width={asset.width}
          height={asset.height}
          mask={`url(#${maskId})`}
          filter={`url(#${colorFilterId})`}
        />
      )}
      {showExpressionOverlay && asset.faceBox && (
        <ExpressionOverlay
          faceBox={asset.faceBox}
          expression={config.expression as Exclude<AvatarConfig["expression"], "blank">}
          furFilter={config.fur !== "light" ? `url(#${colorFilterId})` : undefined}
        />
      )}
      {accessory && box && (
        <image
          data-layer="accessory"
          href={box.href ?? `/images/poses/m9b/accessories/${accessory}.svg`}
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height}
        />
      )}
    </svg>
  );
}

export function PreparedNpcCharacter({ src, alt, className = "prepared-npc-art" }: { src: string; alt: string; className?: string }) {
  return <Image src={src} alt={alt} width={520} height={900} unoptimized decoding="async" className={className} />;
}
