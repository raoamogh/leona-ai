"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { useSidebarStore } from "@/stores/sidebar-store";
import { WorkspaceSwitcher } from "./workspace-switcher";
import { SidebarNavigation } from "./sidebar-navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const collapsed = useSidebarStore((state) => state.collapsed);
  const toggleCollapsed = useSidebarStore((state) => state.toggleCollapsed);

  return (
    <aside
      className={cn(
        "hidden h-dvh shrink-0 flex-col border-r border-border bg-surface-secondary transition-[width] duration-200 lg:flex",
        collapsed ? "w-(--sidebar-collapsed-width)" : "w-(--sidebar-width)",
      )}
    >
      <div
        className={cn(
          "flex h-(--header-height) shrink-0 items-center border-b border-border",
          collapsed ? "justify-center" : "justify-between px-4",
        )}
      >
        {!collapsed && (
          <Link
            href="/overview"
            className="text-[19px] font-semibold tracking-[-0.06em]"
          >
            leona<span className="text-primary">.</span>
          </Link>
        )}

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
      </div>

      <div
        className={cn(
          "shrink-0 border-b border-border",
          collapsed ? "p-2" : "p-3",
        )}
      >
        <WorkspaceSwitcher collapsed={collapsed} />
      </div>

      <SidebarNavigation collapsed={collapsed} />

      <div
        className={cn(
          "shrink-0 border-t border-border py-3",
          collapsed ? "text-center" : "px-4",
        )}
      >
        {!collapsed && (
          <p className="mb-1 text-[11px] text-muted">Development environment</p>
        )}

        <p className="font-mono text-[10px] text-muted">v0.1.0</p>
      </div>
    </aside>
  );
}
