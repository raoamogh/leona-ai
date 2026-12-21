export interface Workspace {
  id: string;
  organization_id: string;
  name: string;
  slug: string;
  description: string | null;
  type: string;
  status: "active" | "paused" | "archived";
  timezone: string;
  created_at: string;
}

export interface SourceConnector {
  id: string;
  name: string;
  description: string | null;
  access_method: string;
  enabled: boolean;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
}
