export const thumbnailIcons = {
  spotify: "/assets/icons/spotify.svg",
  "location.fill": "/assets/icons/sf-symbols/location.fill.png",
  "eye.fill": "/assets/icons/sf-symbols/eye.fill.png",
  "stopwatch.fill": "/assets/icons/sf-symbols/stopwatch.fill.png",
  "cursorarrow.square.fill": "/assets/icons/sf-symbols/cursorarrow.square.fill.png",
} as const;

export const thumbnailColors = [
  "gray",
  "mauve",
  "slate",
  "sage",
  "olive",
  "sand",
  "gold",
  "bronze",
  "brown",
  "yellow",
  "amber",
  "orange",
  "tomato",
  "red",
  "ruby",
  "crimson",
  "pink",
  "plum",
  "purple",
  "violet",
  "iris",
  "indigo",
  "blue",
  "cyan",
  "teal",
  "jade",
  "green",
  "grass",
  "lime",
  "mint",
  "sky",
] as const;
export const thumbnailVariants = ["faded", "solid"] as const;
export const thumbnailBrandColors = { spotify: "#1ED760" } as const;

export type ThumbnailConfig = {
  icon: keyof typeof thumbnailIcons;
  color: (typeof thumbnailColors)[number] | keyof typeof thumbnailBrandColors;
  variant?: (typeof thumbnailVariants)[number];
  squircle?: boolean;
};

// Change this once to try a design across every project that omits variant.
export const thumbnailDefaults: {
  variant: NonNullable<ThumbnailConfig["variant"]>;
} = { variant: "solid" };

export function parseThumbnail(value: unknown): ThumbnailConfig {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("media.thumbnail must be an object with icon and color");
  }

  const { icon, color, variant, squircle } = value as Record<string, unknown>;
  if (typeof icon !== "string" || !Object.hasOwn(thumbnailIcons, icon)) {
    throw new Error(`Unknown thumbnail icon: ${String(icon)}`);
  }
  if (!thumbnailColors.some((name) => name === color) && !(typeof color === "string" && Object.hasOwn(thumbnailBrandColors, color))) {
    throw new Error(`Unknown thumbnail color: ${String(color)}`);
  }
  if (variant !== undefined && !thumbnailVariants.some((name) => name === variant)) {
    throw new Error(`Unknown thumbnail variant: ${String(variant)}`);
  }
  if (squircle !== undefined && typeof squircle !== "boolean") {
    throw new Error("thumbnail.squircle must be true or false");
  }

  return { icon, color, variant, squircle } as ThumbnailConfig;
}
