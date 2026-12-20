import { navigation } from "@/config/navigation";

export type ToolStatus = "available" | "in-development" | "planned";

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  href: string;
  status: ToolStatus;
  execution: "interactive" | "background";
  requiresIntegration: boolean;
}

const backgroundTools = new Set([
  "scrapers",
  "deep-search",
  "product-research",
  "audience-research",
  "creator-discovery",
  "contact-intelligence",
  "competitors",
  "search-intelligence",
  "brand-watcher",
  "content-studio",
  "email-marketing",
  "sms-marketing",
  "calling",
  "agents",
  "workflows",
  "bulk-operations",
  "imports",
  "exports",
]);

const integrationTools = new Set([
  "scrapers",
  "deep-search",
  "creator-discovery",
  "brand-watcher",
  "social-accounts",
  "email-marketing",
  "sms-marketing",
  "calling",
  "streaming",
  "revenue",
]);

const excludedRoutes = new Set([
  "overview",
  "tools",
  "settings",
  "help",
  "development",
]);

export const tools: ToolDefinition[] = navigation.flatMap((group) =>
  group.items
    .filter((item) => !excludedRoutes.has(item.href.slice(1)))
    .map((item) => {
      const id = item.href.slice(1);

      return {
        id,
        name: item.title,
        description: item.description,
        category: group.title,
        href: item.href,
        status: id === "scrapers" ? "in-development" : "planned",
        execution: backgroundTools.has(id) ? "background" : "interactive",
        requiresIntegration: integrationTools.has(id),
      };
    }),
);

export const toolCategories = [...new Set(tools.map((tool) => tool.category))];

export function getTool(id: string) {
  return tools.find((tool) => tool.id === id);
}
