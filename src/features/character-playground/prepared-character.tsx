import Image from "next/image";
import { useId } from "react";
import type { AvatarConfig } from "../avatar/config";
import type { AccessoryBox, PreparedAccessoryName, PreparedAnimationFrame, PreparedPoseAsset } from "./pose-assets";

const furMatrix: Record<Exclude<AvatarConfig["fur"], "light">, string> = {
  cream: ".30 .59 .11 0 .17 .30 .59 .11 0 .12 .30 .59 .11 0 .08 0 0 0 1 0",
  dark: ".21 .41 .08 0 .04 .21 .41 .08 0 -.04 .21 .41 .08 0 -.08 0 0 0 1 0",
  gray: ".30 .59 .11 0 0 .30 .59 .11 0 0 .30 .59 .11 0 0 0 0 0 1 0",
};

type RenderTarget = Pick<PreparedPoseAsset | PreparedAnimationFrame, "src" | "furMask" | "width" | "height" | "accessoryBoxes">;

type PreparedCharacterProps = {
  asset: RenderTarget;
  config: AvatarConfig;
  className?: string;
  label?: string;
  poseName?: string;
};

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

  return (
    <svg
      className={className}
      viewBox={`0 0 ${asset.width} ${asset.height}`}
      role="img"
      aria-label={label ?? `ตัวละครหมี ${config.outfit}${poseName ? ` ${poseName}` : ""} ${config.fur} ${config.accessory}`}
      data-prepared-outfit={config.outfit}
      data-prepared-fur={config.fur}
      data-prepared-accessory={config.accessory}
      data-prepared-pose={poseName}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={asset.width} height={asset.height}>
          <image href={asset.furMask} width={asset.width} height={asset.height} />
        </mask>
        {config.fur !== "light" && (
          <filter id={colorFilterId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={furMatrix[config.fur]} />
          </filter>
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
      {accessory && box && (
        <image
          data-layer="accessory"
          href={`/images/poses/m9b/accessories/${accessory}.svg`}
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
  return <Image src={src} alt={alt} width={520} height={900} unoptimized className={className} />;
}
