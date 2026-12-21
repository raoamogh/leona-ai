import { apiRequest } from "./client";
import type { SourceConnector } from "./types";

export function getConnectors() {
  return apiRequest<SourceConnector[]>("/connectors");
}
