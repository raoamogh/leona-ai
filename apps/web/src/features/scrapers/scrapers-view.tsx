"use client";

import { useState } from "react";
import {
  Database,
  Globe,
  Search,
  Video,
  Camera,
  UsersRound,
  BriefcaseBusiness,
  Music2,
  MessageCircle,
  Rss,
  Plus,
  ArrowUpRight,
  Terminal,
  FolderOpen,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

const sources = [
  {
    id: "website",
    name: "Website Extractor",
    icon: Globe,
    method: "Permitted HTTP extraction",
    capabilities: "Page content, metadata and links",
  },
  {
    id: "search",
    name: "Search Engine",
    icon: Search,
    method: "Search API",
    capabilities: "Search results and keyword research",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: Video,
    method: "YouTube Data API",
    capabilities: "Videos, channels and public comments",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: Camera,
    method: "Authorized Meta integration",
    capabilities: "Supported profiles and media",
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: UsersRound,
    method: "Meta Graph API",
    capabilities: "Authorized pages and content",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: BriefcaseBusiness,
    method: "Approved API integration",
    capabilities: "Permitted professional data",
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: Music2,
    method: "Approved API integration",
    capabilities: "Supported creator and video data",
  },
  {
    id: "reddit",
    name: "Reddit",
    icon: MessageCircle,
    method: "Reddit API",
    capabilities: "Public discussions and communities",
  },
  {
    id: "x",
    name: "X / Twitter",
    icon: MessageCircle,
    method: "X API",
    capabilities: "Supported public conversations",
  },
  {
    id: "rss",
    name: "RSS Feeds",
    icon: Rss,
    method: "RSS / Atom",
    capabilities: "Articles, updates and publications",
  },
  {
    id: "app-store",
    name: "Apple App Store",
    icon: SmartphoneIcon,
    method: "Supported store data",
    capabilities: "Public application metadata",
  },
  {
    id: "google-play",
    name: "Google Play",
    icon: SmartphoneIcon,
    method: "Permitted data source",
    capabilities: "Public application metadata",
  },
];

function SmartphoneIcon({
  size = 18,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return <Database size={size} className={className} />;
}

const tabs = ["Overview", "Sources", "Execution logs", "Datasets"] as const;

type Tab = (typeof tabs)[number];

export function ScrapersView() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [query, setQuery] = useState("");
  const [showNotice, setShowNotice] = useState(false);

  const filteredSources = sources.filter((source) =>
    `${source.name} ${source.capabilities}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-8 md:px-10 md:py-10">
      <PageHeader
        eyebrow="Research & Intelligence"
        title="Data Scrapers"
        description="Manage data sources, extraction workloads, execution history and collected datasets."
        actions={
          <button
            type="button"
            onClick={() => setShowNotice(!showNotice)}
            className="flex h-9 items-center gap-2 bg-primary px-4 text-sm font-medium text-white"
          >
            <Plus size={16} />
            New extraction
          </button>
        }
      />

      {showNotice && (
        <div className="mt-5 border-l-2 border-primary bg-surface-secondary p-4">
          <p className="text-sm font-medium">
            Extraction service not connected
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Extraction jobs will become available once the backend, job queue
            and source connectors are configured.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 border-b border-border py-7 lg:grid-cols-4">
        {[
          ["Configured sources", "0"],
          ["Active jobs", "0"],
          ["Records collected", "0"],
          ["Failed jobs", "0"],
        ].map(([label, value], index) => (
          <div
            key={label}
            className={cn(
              "px-5 py-3",
              index !== 0 && "lg:border-l lg:border-border",
              index === 0 && "lg:pl-0",
            )}
          >
            <p className="text-xs text-muted">{label}</p>

            <p className="mt-2 text-3xl font-semibold tracking-tight">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex gap-6 overflow-x-auto border-b border-border">
        {tabs.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTab(name)}
            className={cn(
              "shrink-0 border-b-2 py-4 text-sm",
              tab === name
                ? "border-primary font-medium text-primary"
                : "border-transparent text-muted hover:text-foreground",
            )}
          >
            {name}
          </button>
        ))}
      </div>

      {(tab === "Overview" || tab === "Sources") && (
        <section className="pt-7">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
            <div>
              <h2 className="text-lg font-semibold">Data sources</h2>

              <p className="mt-1 text-xs text-muted">
                {sources.length} planned source connectors
              </p>
            </div>

            <div className="relative">
              <Search size={15} className="absolute left-3 top-3 text-muted" />

              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search sources..."
                aria-label="Search sources"
                className="h-10 border border-border-strong bg-background pl-9 pr-3 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-190 text-left text-sm">
              <thead>
                <tr className="border-y border-border text-xs text-muted">
                  <th className="py-4 font-medium">Source</th>
                  <th className="px-4 py-4 font-medium">Access method</th>
                  <th className="px-4 py-4 font-medium">Capabilities</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredSources.map((source) => {
                  const Icon = source.icon;

                  return (
                    <tr
                      key={source.id}
                      className="border-b border-border hover:bg-surface-hover"
                    >
                      <td className="py-5">
                        <div className="flex items-center gap-3">
                          <Icon size={18} className="shrink-0 text-primary" />

                          <span className="font-medium">{source.name}</span>
                        </div>
                      </td>

                      <td className="px-4 py-5 text-xs text-muted">
                        {source.method}
                      </td>

                      <td className="px-4 py-5 text-xs text-muted">
                        {source.capabilities}
                      </td>

                      <td className="px-4 py-5 text-xs text-muted">
                        Not connected
                      </td>

                      <td className="py-5 text-right">
                        <button
                          type="button"
                          disabled
                          className="inline-flex items-center gap-1 text-xs text-muted opacity-50"
                        >
                          Configure
                          <ArrowUpRight size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredSources.length === 0 && (
              <p className="py-12 text-center text-sm text-muted">
                No matching sources.
              </p>
            )}
          </div>
        </section>
      )}

      {tab === "Execution logs" && (
        <div className="flex min-h-80 flex-col items-center justify-center text-center">
          <Terminal size={30} strokeWidth={1.4} className="text-muted" />

          <h2 className="mt-4 font-semibold">No execution history</h2>

          <p className="mt-2 text-sm text-muted">
            Extraction job logs will appear here.
          </p>
        </div>
      )}

      {tab === "Datasets" && (
        <div className="flex min-h-80 flex-col items-center justify-center text-center">
          <FolderOpen size={30} strokeWidth={1.4} className="text-muted" />

          <h2 className="mt-4 font-semibold">No datasets</h2>

          <p className="mt-2 text-sm text-muted">
            Completed extraction results will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
