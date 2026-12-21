import { createClient } from "@/lib/supabase/client";

interface APIEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export class APIError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "APIError";
  }
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080"
).replace(/\/$/, "");

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error("Invalid API path");
  }

  const supabase = createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new APIError(401, "UNAUTHORIZED", "Authentication required");
  }

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  headers.set("Authorization", `Bearer ${session.access_token}`);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}/api/v1${path}`, {
    ...options,
    headers,
    cache: "no-store",
    redirect: "error",
  });

  const result = (await response.json()) as APIEnvelope<T>;

  if (!response.ok || !result.success) {
    throw new APIError(
      response.status,
      result.error?.code ?? "UNKNOWN_ERROR",
      result.error?.message ?? "Request failed",
    );
  }

  return result.data as T;
}
