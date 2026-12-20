"use client";

import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { useSidebarStore } from "@/stores/sidebar-store";
import { WorkspaceSwitcher } from "./workspace-switcher";
import { SidebarNavigation } from "./sidebar-navigation";
import { Button } from "@/components/ui/button";

export function MobileSidebar() {
  const mobileOpen = useSidebarStore((state) => state.mobileOpen);

  const setMobileOpen = useSidebarStore((state) => state.setMobileOpen);

  return (
    <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/30 lg:hidden" />

        <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col border-r border-border bg-surface-secondary lg:hidden">
          <Dialog.Title className="sr-only">
            Application navigation
          </Dialog.Title>

          <Dialog.Description className="sr-only">
            Navigate between Leona AI modules.
          </Dialog.Description>

          <div className="flex h-(--header-height) shrink-0 items-center justify-between border-b border-border px-4">
            <Link
              href="/overview"
              onClick={() => setMobileOpen(false)}
              className="text-xl font-semibold tracking-[-0.06em]"
            >
              leona<span className="text-primary">.</span>
            </Link>

            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Close navigation"
              >
                <X />
              </Button>
            </Dialog.Close>
          </div>

          <div className="shrink-0 border-b border-border p-3">
            <WorkspaceSwitcher />
          </div>

          <SidebarNavigation onNavigate={() => setMobileOpen(false)} />

          <div className="shrink-0 border-t border-border px-4 py-3">
            <p className="text-xs text-muted">Development environment</p>

            <p className="mt-1 font-mono text-[10px] text-muted">v0.1.0</p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
