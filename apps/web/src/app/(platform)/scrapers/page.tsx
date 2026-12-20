import type { Metadata } from "next";
import { ScrapersView } from "@/features/scrapers/scrapers-view";

export const metadata: Metadata = {
  title: "Data Scrapers",
  description: "Manage data extraction and source connectors.",
};

export default function ScrapersPage() {
  return <ScrapersView />;
}
