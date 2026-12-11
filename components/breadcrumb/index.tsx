"use client";

import { cn } from "@/lib/cn";

import { ChevronRight } from "lucide-react";
import { Link } from "next-view-transitions";
import { usePathname } from "next/navigation";
import React from "react";

export const Breadcrumb = () => {
  const pathname = usePathname();

  const paths = pathname.split("/").filter((path) => path !== "");

  return (
    <nav aria-label="Breadcrumb" className={cn("mt-0 mb-4 flex w-full flex-wrap items-center gap-1 align-middle font-normal text-sm")}>
      <Link
        className="inline-flex min-h-10 min-w-10 items-center text-muted transition-colors duration-150 hover:text-foreground motion-reduce:transition-none"
        href="/"
      >
        Home
      </Link>
      <ChevronRight aria-hidden="true" className="size-4 text-muted" />
      {paths.map((path, index) => {
        const href = `/${paths.slice(0, index + 1).join("/")}`;
        const label = path.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

        const isLast = index === paths.length - 1;

        return (
          <React.Fragment key={href}>
            {isLast ? (
              <span aria-current="page" className="min-w-0 text-foreground">
                {label}
              </span>
            ) : (
              <Link
                className="inline-flex min-h-10 items-center text-muted transition-colors duration-150 hover:text-foreground motion-reduce:transition-none"
                href={href}
              >
                {label}
              </Link>
            )}
            {index < paths.length - 1 && <ChevronRight aria-hidden="true" className="size-4 text-muted" />}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
