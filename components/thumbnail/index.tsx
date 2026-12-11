"use client";

import type { ThumbnailConfig } from "@/lib/thumbnail";
import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";
import { thumbnailBrandColors, thumbnailDefaults, thumbnailIcons } from "@/lib/thumbnail";

import { useId } from "react";

import "./thumbnail.css";

interface ThumbnailProps extends ThumbnailConfig {
  className?: string;
  style?: CSSProperties;
  label?: string;
}

export function Thumbnail({ icon, color, variant = thumbnailDefaults.variant, squircle, className, style, label }: ThumbnailProps) {
  const clipId = useId();
  const hasSquircle = squircle ?? variant === "faded";
  const brandColor = Object.hasOwn(thumbnailBrandColors, color) ? thumbnailBrandColors[color as keyof typeof thumbnailBrandColors] : undefined;
  const colors = {
    "--thumbnail-soft": brandColor ? `color-mix(in srgb, ${brandColor} 12%, var(--bg))` : `var(--${color}-3)`,
    "--thumbnail-color": brandColor ?? `var(--${color}-11)`,
    "--thumbnail-solid": brandColor ?? `var(--${color}-10)`,
    "--thumbnail-icon": `url("${thumbnailIcons[icon]}")`,
    ...style,
  } as CSSProperties;

  return (
    <div
      className={cn("thumbnail rounded-base", className)}
      style={colors}
      data-variant={variant}
      data-squircle={hasSquircle || undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {hasSquircle && (
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <defs>
            <clipPath id={clipId} clipPathUnits="objectBoundingBox">
              <path d="M.5 0C.74 0 .86 0 .933 .067C1 .135 1 .255 1 .5C1 .745 1 .865 .933 .933C.86 1 .74 1 .5 1C.26 1 .14 1 .067 .933C0 .865 0 .745 0 .5C0 .255 0 .135 .067 .067C.14 0 .26 0 .5 0Z" />
            </clipPath>
          </defs>
        </svg>
      )}
      <div className="thumbnail-frame" style={hasSquircle ? { clipPath: `url(#${clipId})` } : undefined}>
        <span className="thumbnail-icon" />
      </div>
    </div>
  );
}
