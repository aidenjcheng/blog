"use client";

import type React from "react";

import { cn } from "@/lib/cn";

import { Monitor, Moon, Sun } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";

export const AppThemeSwitcher = () => {
  const [mounted, setMounted] = useState(false);
  const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { theme, setTheme } = useTheme();

  const transitionTheme = useCallback((callback: () => void) => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.remove("transitioning");
      callback();
      return;
    }
    root.classList.add("transitioning");
    void root.offsetHeight;
    callback();
    if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
    transitionTimeoutRef.current = setTimeout(() => root.classList.remove("transitioning"), 200);
  }, []);

  useEffect(() => {
    setMounted(true);

    return () => {
      if (transitionTimeoutRef.current) clearTimeout(transitionTimeoutRef.current);
      document.documentElement.classList.remove("transitioning");
    };
  }, []);

  if (!mounted) return null;

  const buttons = [
    {
      label: "system",
      icon: <Monitor width={13} />,
      active: theme === "system",
    },
    { label: "dark", icon: <Moon width={13} />, active: theme === "dark" },
    { label: "light", icon: <Sun width={13} />, active: theme === "light" },
  ];

  return (
    <span className="flex w-fit items-center gap-0.5 overflow-hidden rounded-[6px] bg-gray-3 p-[2px]">
      {buttons.map(({ label, icon, active }) => (
        <button
          type="button"
          key={label}
          onClick={() => transitionTheme(() => setTheme(label))}
          aria-label={`Use ${label} theme`}
          aria-pressed={active}
          className={cn(
            "flex size-10 items-center justify-center rounded-[4px] transition-[background-color,color,opacity,transform] duration-150 ease-out hover:opacity-75 motion-safe:active:scale-[0.96] motion-reduce:transition-none",
            active ? "bg-background text-foreground" : "",
          )}
        >
          {icon}
        </button>
      ))}
    </span>
  );
};

export const AppThemeProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <ThemeProvider enableSystem={true} attribute="class" storageKey="theme" defaultTheme="system">
      {children}
    </ThemeProvider>
  );
};
