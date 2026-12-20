"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { tools, toolCategories } from "@/config/tools";
import { navigationItems } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function ToolsDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All tools");

  const filteredTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return tools.filter((tool) => {
      const matchesCategory =
        category === "All tools" || tool.category === category;

      const matchesQuery =
        tool.name.toLowerCase().includes(normalized) ||
        tool.description.toLowerCase().includes(normalized);

      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-8 md:px-10 md:py-10">
      <PageHeader
        eyebrow="Workspace"
        title="All tools"
        description="Explore research, distribution, content, automation and operational tools."
      />

      <div className="flex flex-col gap-8 pt-8 xl:flex-row">
        <aside className="w-full shrink-0 xl:w-52">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">
            Categories
          </p>

          <div className="flex flex-wrap gap-1 xl:flex-col">
            {["All tools", ...toolCategories].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setCategory(name)}
                className={cn(
                  "border-l-2 px-3 py-2 text-left text-sm transition-colors",
                  category === name
                    ? "border-primary bg-accent-subtle font-medium text-primary"
                    : "border-transparent text-muted hover:bg-surface-hover",
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
            <div className="relative w-full max-w-sm">
              <Search size={16} className="absolute left-3 top-3 text-muted" />

              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find a tool..."
                aria-label="Find a tool"
                className="h-10 w-full border border-border-strong bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <span className="text-xs text-muted">
              {filteredTools.length} tools
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th className="py-4 font-medium">Tool</th>
                  <th className="px-4 py-4 font-medium">Execution</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="py-4 text-right font-medium">Open</th>
                </tr>
              </thead>

              <tbody>
                {filteredTools.map((tool) => {
                  const Icon = navigationItems.find(
                    (item) => item.href === tool.href,
                  )?.icon;

                  return (
                    <tr
                      key={tool.id}
                      className="border-b border-border transition-colors hover:bg-surface-hover"
                    >
                      <td className="py-5 pr-4">
                        <div className="flex items-start gap-3">
                          {Icon && (
                            <Icon
                              size={19}
                              strokeWidth={1.6}
                              className="mt-0.5 shrink-0 text-primary"
                            />
                          )}

                          <div>
                            <Link
                              href={tool.href}
                              className="font-medium hover:text-primary"
                            >
                              {tool.name}
                            </Link>

                            <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
                              {tool.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5 capitalize text-muted">
                        {tool.execution}
                      </td>

                      <td className="px-4 py-5 text-xs">
                        <span
                          className={
                            tool.status === "in-development"
                              ? "text-primary"
                              : "text-muted"
                          }
                        >
                          {tool.status === "in-development"
                            ? "In development"
                            : tool.status === "available"
                              ? "Available"
                              : "Planned"}
                        </span>
                      </td>

                      <td className="py-5 text-right">
                        <Link
                          href={tool.href}
                          aria-label={`Open ${tool.name}`}
                          className="inline-flex p-2 text-muted hover:text-primary"
                        >
                          <ArrowUpRight size={16} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredTools.length === 0 && (
              <p className="py-16 text-center text-sm text-muted">
                No matching tools found.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
