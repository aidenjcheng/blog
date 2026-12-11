"use client";

import type { ThumbnailConfig } from "@/lib/thumbnail";
import type { ReactNode } from "react";

import { Thumbnail } from "@/components/thumbnail";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { thumbnailBrandColors, thumbnailColors, thumbnailDefaults, thumbnailIcons, thumbnailVariants } from "@/lib/thumbnail";

import { useId, useState } from "react";

interface PlaygroundOption<Value extends string> {
  value: Value;
  label: ReactNode;
}

function PlaygroundSelect<Value extends string>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: Value;
  options: PlaygroundOption<Value>[];
  onValueChange: (value: Value) => void;
}) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label className="text-muted text-sm" htmlFor={id}>
        {label}
      </label>
      <Select<Value>
        value={value}
        items={options}
        onValueChange={(nextValue) => {
          if (nextValue !== null) onValueChange(nextValue);
        }}
      >
        <SelectTrigger id={id} className="min-w-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start" alignItemWithTrigger={false}>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value} label={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

const variantOptions = thumbnailVariants.map((value) => ({
  value,
  label: value,
}));
const iconOptions = (Object.keys(thumbnailIcons) as ThumbnailConfig["icon"][]).map((value) => ({ value, label: value }));
const colorOptions = [...thumbnailColors, ...(Object.keys(thumbnailBrandColors) as (keyof typeof thumbnailBrandColors)[])].map((value) => ({
  value,
  label: (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-3 shrink-0 rounded-full"
        style={{
          backgroundColor: Object.hasOwn(thumbnailBrandColors, value) ? thumbnailBrandColors[value as keyof typeof thumbnailBrandColors] : `var(--${value}-9)`,
        }}
      />
      {value}
    </span>
  ),
}));

export function ThumbnailPlayground() {
  const [icon, setIcon] = useState<ThumbnailConfig["icon"]>("spotify");
  const [color, setColor] = useState<ThumbnailConfig["color"]>("spotify");
  const [variant, setVariant] = useState(thumbnailDefaults.variant);
  const [squircle, setSquircle] = useState(thumbnailDefaults.variant === "faded");

  return (
    <div className="my-6 flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PlaygroundSelect
          label="Style"
          value={variant}
          options={variantOptions}
          onValueChange={(nextVariant) => {
            setVariant(nextVariant);
            setSquircle(nextVariant === "faded");
          }}
        />
        <PlaygroundSelect label="Color" value={color} options={colorOptions} onValueChange={setColor} />
        <PlaygroundSelect label="Icon" value={icon} options={iconOptions} onValueChange={setIcon} />
        <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-small px-2">
          <input className="size-4 accent-blue-10" type="checkbox" checked={squircle} onChange={(event) => setSquircle(event.target.checked)} />
          Squircle
        </label>
      </div>
      <Thumbnail icon={icon} color={color} variant={variant} squircle={squircle} label="Thumbnail preview" />
      <pre className="overflow-x-auto rounded-base bg-gray-3 p-3 text-sm">
        <code>{`<Thumbnail icon="${icon}" color="${color}" variant="${variant}" squircle={${squircle}} />`}</code>
      </pre>
    </div>
  );
}
