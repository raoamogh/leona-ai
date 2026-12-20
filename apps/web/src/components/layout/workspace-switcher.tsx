"use client";

import { ChevronsUpDown, Check, Building2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";

interface WorkspaceSwitcherProps {
  collapsed?: boolean;
}

export function WorkspaceSwitcher({
  collapsed = false,
}: WorkspaceSwitcherProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Switch workspace"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-sm text-left transition-colors hover:bg-surface-hover",
            collapsed
              ? "justify-center p-1.5"
              : "border border-border-strong p-2",
          )}
        >
          <div className="flex size-8 shrink-0 items-center justify-center bg-primary text-sm font-semibold text-white">
            L
          </div>

          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  Leona Workspace
                </p>

                <p className="truncate text-[11px] text-muted">
                  Development workspace
                </p>
              </div>

              <ChevronsUpDown size={14} className="shrink-0 text-muted" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        side={collapsed ? "right" : "bottom"}
        className="w-56"
      >
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>

        <DropdownMenuItem>
          <Building2 />
          <span className="flex-1">Leona Workspace</span>
          <Check className="text-primary" />
        </DropdownMenuItem>

        <DropdownMenuItem disabled>
          Additional workspaces coming soon
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
