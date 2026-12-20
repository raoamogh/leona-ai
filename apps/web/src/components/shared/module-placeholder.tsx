import Link from "next/link";
import { ArrowUpRight, Construction } from "lucide-react";

import type { NavigationItem } from "@/config/navigation";
import { PageHeader } from "./page-header";
import { Button } from "@/components/ui/button";

interface ModulePlaceholderProps {
  module: NavigationItem;
}

export function ModulePlaceholder({ module }: ModulePlaceholderProps) {
  const Icon = module.icon;

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-8 md:px-10 md:py-10">
      <PageHeader title={module.title} description={module.description} />

      <section className="flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
        <div className="mb-6 flex size-16 items-center justify-center border border-border-strong bg-surface-secondary">
          <Icon size={28} strokeWidth={1.4} className="text-primary" />
        </div>

        <div className="mb-3 flex items-center gap-2 text-xs text-muted">
          <Construction size={13} />

          <span>Implementation pending</span>
        </div>

        <h2 className="text-xl font-semibold tracking-tight">{module.title}</h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          {module.description} This module is part of the planned Leona AI
          platform and is not operational yet.
        </p>

        <Button asChild variant="outline" className="mt-6">
          <Link href="/development">
            View development progress
            <ArrowUpRight size={14} />
          </Link>
        </Button>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted">
        <span>Leona AI / Development preview</span>

        <span className="font-mono">v0.1.0</span>
      </footer>
    </div>
  );
}
