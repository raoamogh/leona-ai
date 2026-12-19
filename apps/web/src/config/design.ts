export const designConfig = {
  layout: {
    sidebarWidth: 248,
    sidebarCollapsedWidth: 64,
    headerHeight: 56,
    contentMaxWidth: 1600,
  },

  radius: {
    none: 0,
    small: 4,
    medium: 6,
    large: 8,
  },

  typography: {
    pageTitle: "text-2xl font-semibold tracking-tight",
    sectionTitle: "text-base font-semibold",
    body: "text-sm",
    label: "text-xs font-medium",
    caption: "text-xs text-muted",
  },

  transition: {
    fast: 120,
    normal: 180,
    slow: 240,
  },
} as const;
