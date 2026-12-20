import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { navigationItems } from "@/config/navigation";
import { ModulePlaceholder } from "@/components/shared/module-placeholder";

export const instant = false;

interface ModulePageProps {
  params: Promise<{
    module: string;
  }>;
}

export function generateStaticParams() {
  const dedicatedRoutes = new Set(["/tools", "/scrapers"]);

  return navigationItems
    .filter((item) => !dedicatedRoutes.has(item.href))
    .map((item) => ({
      module: item.href.slice(1),
    }));
}

export async function generateMetadata({
  params,
}: ModulePageProps): Promise<Metadata> {
  const { module } = await params;

  const item = navigationItems.find((entry) => entry.href === `/${module}`);

  if (!item) {
    return {
      title: "Module not found",
    };
  }

  return {
    title: item.title,
    description: item.description,
  };
}

export default async function ModulePage({ params }: ModulePageProps) {
  const { module } = await params;

  const item = navigationItems.find((entry) => entry.href === `/${module}`);

  if (!item) {
    notFound();
  }

  return <ModulePlaceholder module={item} />;
}
