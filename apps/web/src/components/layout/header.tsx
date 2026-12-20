"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Search, ArrowUpRight, GitBranch } from "lucide-react";
import Link from "next/link";

import { Breadcrumbs } from "./breadcrumbs";
import { UserMenu } from "./user-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { useSidebarStore } from "@/stores/sidebar-store";
import { navigationItems } from "@/config/navigation";

export function Header() {
  const router = useRouter();

  const setMobileOpen = useSidebarStore((state) => state.setMobileOpen);

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const results = navigationItems.filter(
    (item) =>
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery),
  );

  function navigate(href: string) {
    setSearchOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <>
      <header className="flex h-(--header-height) shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </Button>

          <Breadcrumbs />
        </div>

        <div className="flex shrink-0 items-center gap-2 md:gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search modules"
            className="flex h-8 items-center gap-2 rounded-sm px-2 text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <Search size={16} strokeWidth={1.7} />

            <span className="hidden text-xs sm:inline">Search</span>

            <kbd className="hidden border border-border px-1.5 py-0.5 font-mono text-[10px] md:inline">
              ⌘ K
            </kbd>
          </button>

          <Link
            href="/development"
            aria-label="Development progress"
            className="hidden items-center gap-2 text-xs text-muted transition-colors hover:text-primary sm:flex"
          >
            <GitBranch size={15} strokeWidth={1.7} />

            <span className="hidden xl:inline">Development</span>
          </Link>

          <div className="h-5 border-l border-border" />

          <UserMenu />
        </div>
      </header>

      <Dialog
        open={searchOpen}
        onOpenChange={(open) => {
          setSearchOpen(open);

          if (!open) setQuery("");
        }}
      >
        <DialogContent className="max-w-xl p-0">
          <DialogHeader className="mb-0 border-b border-border px-5 pt-5 pb-4">
            <DialogTitle>Search Leona</DialogTitle>

            <DialogDescription>
              Navigate to any platform module.
            </DialogDescription>

            <form
              className="relative mt-2"
              onSubmit={(event) => {
                event.preventDefault();

                if (results.length > 0) {
                  navigate(results[0].href);
                }
              }}
            >
              <Search
                size={16}
                className="absolute top-2.5 left-3 text-muted"
              />

              <Input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search modules..."
                aria-label="Search modules"
                className="pl-9"
              />
            </form>
          </DialogHeader>

          <div className="max-h-80 overflow-y-auto p-2">
            {results.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted">
                No matching modules.
              </p>
            ) : (
              results.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigate(item.href)}
                    className="flex w-full items-center gap-3 rounded-sm px-3 py-3 text-left transition-colors hover:bg-surface-hover"
                  >
                    <Icon
                      size={17}
                      strokeWidth={1.7}
                      className="shrink-0 text-muted"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{item.title}</p>

                      <p className="truncate text-xs text-muted">
                        {item.description}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-muted-light"
                    />
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-border px-5 py-3 text-[11px] text-muted">
            Enter to open the first result · Esc to close
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
