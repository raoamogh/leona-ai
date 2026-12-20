"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { navigation } from "@/config/navigation";
import { cn } from "@/lib/utils";

import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

interface SidebarNavigationProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNavigation({
  collapsed = false,
  onNavigate,
}: SidebarNavigationProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className={cn(
        "flex flex-1 flex-col overflow-y-auto overflow-x-hidden py-3",
        collapsed ? "px-2" : "px-3",
      )}
    >
      {navigation.map((group, index) => (
        <div
          key={group.title}
          className={cn(
            collapsed ? "space-y-1" : "space-y-0.5",
            index !== 0 && "mt-5",
          )}
        >
          {!collapsed ? (
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.08em] text-muted uppercase">
              {group.title}
            </p>
          ) : (
            index !== 0 && <div className="mx-2 mb-2 border-t border-border" />
          )}

          {group.items.map((item) => {
            const Icon = item.icon;

            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            const link = (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                aria-label={collapsed ? item.title : undefined}
                className={cn(
                  "relative flex h-8 items-center gap-2.5 rounded-sm text-[13px] transition-colors duration-150",
                  collapsed ? "justify-center" : "px-2.5",
                  active
                    ? "bg-accent-subtle font-medium text-primary"
                    : "text-muted hover:bg-surface-hover hover:text-foreground",
                )}
              >
                {active && (
                  <span className="absolute top-1.5 bottom-1.5 left-0 w-0.5 bg-primary" />
                )}

                <Icon size={16} strokeWidth={1.7} className="shrink-0" />

                {!collapsed && <span className="truncate">{item.title}</span>}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>

                  <TooltipContent side="right">{item.title}</TooltipContent>
                </Tooltip>
              );
            }

            return <div key={item.href}>{link}</div>;
          })}
        </div>
      ))}
    </nav>
  );
}
