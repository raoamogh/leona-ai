"use client";

import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { getNavigationItem, getNavigationGroup } from "@/config/navigation";

export function Breadcrumbs() {
  const pathname = usePathname();

  const item = getNavigationItem(pathname);
  const group = getNavigationGroup(pathname);

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-2 text-[13px]"
    >
      <span className="hidden shrink-0 text-muted md:inline">
        {group?.title ?? "Workspace"}
      </span>

      <ChevronRight
        size={13}
        className="hidden shrink-0 text-muted-light md:block"
      />

      <span
        aria-current="page"
        className="truncate font-medium text-foreground"
      >
        {item?.title ?? "Overview"}
      </span>
    </nav>
  );
}
