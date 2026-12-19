export const appConfig = {
  name: "Leona AI",
  description: "Growth, distribution and revenue operating system.",
  version: "0.1.0",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
} as const;
