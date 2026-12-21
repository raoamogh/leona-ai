import { apiRequest } from "./client";
import type { Workspace } from "./types";

export function getWorkspaces() {
  return apiRequest<Workspace[]>("/workspaces");
}
