import {
  LayoutDashboard,
  Command,
  BookOpen,
  UsersRound,
  Search,
  Radar,
  Clapperboard,
  CalendarDays,
  Megaphone,
  Mail,
  Inbox,
  ContactRound,
  Bot,
  Workflow,
  Phone,
  FileText,
  Globe,
  Video,
  CalendarCheck,
  Radio,
  ChartNoAxesCombined,
  Wallet,
  Plug,
  Settings,
  GitBranch,
  ShieldCheck,
  ListTodo,
  Database,
  ScanSearch,
  Library,
  Building2,
  Layers,
  Network,
  Smartphone,
  MessageSquare,
  FolderOpen,
  UserRound,
  ListChecks,
  History,
  CreditCard,
  Target,
  Compass,
  Bell,
  KeyRound,
  Upload,
  Download,
  Gauge,
  Mic,
  TrendingUp,
  Server,
  CircleHelp,
  type LucideIcon,
} from "lucide-react";

export interface NavigationItem {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

function item(
  title: string,
  slug: string,
  icon: LucideIcon,
  description: string,
): NavigationItem {
  return {
    title,
    href: `/${slug}`,
    icon,
    description,
  };
}

export const navigation: NavigationGroup[] = [
  {
    title: "Workspace",
    items: [
      item(
        "Overview",
        "overview",
        LayoutDashboard,
        "Monitor workspace operations and performance.",
      ),
      item(
        "Command Center",
        "command-center",
        Command,
        "Execute AI-assisted tasks and growth strategies.",
      ),
      item(
        "All Tools",
        "tools",
        Layers,
        "Explore available platform tools and capabilities.",
      ),
      item(
        "Workspaces",
        "workspaces",
        Building2,
        "Create and manage independent workspaces.",
      ),
      item(
        "Knowledge Base",
        "knowledge-base",
        BookOpen,
        "Manage documents and workspace knowledge.",
      ),
      item(
        "Growth Goals",
        "growth-goals",
        Target,
        "Define and track measurable growth objectives.",
      ),
    ],
  },
  {
    title: "Research & Intelligence",
    items: [
      item(
        "Data Scrapers",
        "scrapers",
        Database,
        "Manage authorized data extraction jobs.",
      ),
      item(
        "Deep Search",
        "deep-search",
        ScanSearch,
        "Research public professional and business information.",
      ),
      item(
        "Product Research",
        "product-research",
        Search,
        "Analyze products, features and market opportunities.",
      ),
      item(
        "Audience Research",
        "audience-research",
        UsersRound,
        "Discover relevant public conversations and audience trends.",
      ),
      item(
        "Creator Discovery",
        "creator-discovery",
        UserRound,
        "Discover relevant creators and partnership opportunities.",
      ),
      item(
        "Contact Intelligence",
        "contact-intelligence",
        ContactRound,
        "Manage authorized professional contact information.",
      ),
      item(
        "Competitor Research",
        "competitors",
        Compass,
        "Analyze competitors and market positioning.",
      ),
      item(
        "Search Intelligence",
        "search-intelligence",
        TrendingUp,
        "Research keywords, search intent and emerging topics.",
      ),
      item(
        "Brand Watcher",
        "brand-watcher",
        Radar,
        "Monitor brand mentions and reputation.",
      ),
      item(
        "Distribution Opportunities",
        "opportunities",
        Network,
        "Review relevant distribution and engagement opportunities.",
      ),
    ],
  },
  {
    title: "Content & Social",
    items: [
      item(
        "Content Studio",
        "content-studio",
        Clapperboard,
        "Create and manage multimedia content.",
      ),
      item(
        "Content Library",
        "content-library",
        Library,
        "Organize generated and uploaded content.",
      ),
      item(
        "Media Assets",
        "media-assets",
        FolderOpen,
        "Manage images, videos, audio and brand assets.",
      ),
      item(
        "AI Influencers",
        "influencers",
        Bot,
        "Manage disclosed virtual creator identities.",
      ),
      item(
        "Social Accounts",
        "social-accounts",
        Smartphone,
        "Manage authorized social media connections.",
      ),
      item(
        "Social Calendar",
        "social-calendar",
        CalendarDays,
        "Schedule approved content.",
      ),
      item(
        "Campaigns",
        "campaigns",
        Megaphone,
        "Manage marketing and distribution campaigns.",
      ),
      item(
        "Engagement",
        "engagement",
        MessageSquare,
        "Review and manage permitted audience engagement.",
      ),
    ],
  },
  {
    title: "Outreach & Sales",
    items: [
      item(
        "Outreach",
        "outreach",
        Mail,
        "Manage authorized outreach campaigns.",
      ),
      item(
        "Email Marketing",
        "email-marketing",
        Mail,
        "Prepare and deliver compliant email campaigns.",
      ),
      item(
        "SMS Marketing",
        "sms-marketing",
        Smartphone,
        "Manage consent-based SMS campaigns.",
      ),
      item("Unified Inbox", "inbox", Inbox, "Manage incoming conversations."),
      item(
        "Contacts & CRM",
        "contacts",
        ContactRound,
        "Manage business contacts and relationships.",
      ),
      item(
        "Sales Pipeline",
        "sales",
        TrendingUp,
        "Manage qualified sales opportunities.",
      ),
      item(
        "AI Calling",
        "calling",
        Phone,
        "Manage authorized AI voice operations.",
      ),
      item(
        "Voice Agents",
        "voice-agents",
        Mic,
        "Configure voice agents and calling permissions.",
      ),
    ],
  },
  {
    title: "Automation",
    items: [
      item("AI Agents", "agents", Bot, "Configure specialized AI agents."),
      item(
        "Workflows",
        "workflows",
        Workflow,
        "Build and manage automated workflows.",
      ),
      item(
        "Bulk Operations",
        "bulk-operations",
        Layers,
        "Manage large background workloads.",
      ),
      item(
        "Activity & Jobs",
        "jobs",
        ListTodo,
        "Monitor execution progress and failures.",
      ),
      item(
        "Approval Center",
        "approvals",
        ListChecks,
        "Review actions requiring authorization.",
      ),
    ],
  },
  {
    title: "Marketing",
    items: [
      item(
        "Blogging & SEO",
        "seo",
        FileText,
        "Manage articles and search optimization.",
      ),
      item(
        "Communities",
        "communities",
        Globe,
        "Discover and manage relevant communities.",
      ),
      item(
        "Webinars",
        "webinars",
        Video,
        "Manage webinar events and registrations.",
      ),
      item(
        "Appointments",
        "appointments",
        CalendarCheck,
        "Manage booking pages and appointments.",
      ),
      item(
        "Live Streaming",
        "streaming",
        Radio,
        "Manage streams and media playlists.",
      ),
    ],
  },
  {
    title: "Performance",
    items: [
      item(
        "Analytics",
        "analytics",
        ChartNoAxesCombined,
        "Analyze campaign and acquisition performance.",
      ),
      item(
        "Revenue",
        "revenue",
        Wallet,
        "Monitor workspace revenue and subscriptions.",
      ),
      item(
        "Reports",
        "reports",
        FileText,
        "Generate operational and performance reports.",
      ),
      item(
        "Usage & Costs",
        "usage",
        Gauge,
        "Monitor API usage and infrastructure costs.",
      ),
    ],
  },
  {
    title: "Data Management",
    items: [
      item(
        "Datasets",
        "datasets",
        Database,
        "Manage collected and imported datasets.",
      ),
      item("Imports", "imports", Upload, "Import supported workspace data."),
      item("Exports", "exports", Download, "Export authorized workspace data."),
    ],
  },
  {
    title: "Administration",
    items: [
      item(
        "Central Admin",
        "admin",
        ShieldCheck,
        "Manage platform-wide administration.",
      ),
      item(
        "Team & Permissions",
        "team",
        UsersRound,
        "Manage members and access permissions.",
      ),
      item(
        "Subscriptions",
        "subscriptions",
        CreditCard,
        "Manage subscriptions and resource allocations.",
      ),
      item(
        "Integrations",
        "integrations",
        Plug,
        "Configure authorized external integrations.",
      ),
      item(
        "API & Webhooks",
        "api-webhooks",
        KeyRound,
        "Manage API credentials and webhook endpoints.",
      ),
      item(
        "Audit Logs",
        "audit-logs",
        History,
        "Review recorded platform activities.",
      ),
      item(
        "System Health",
        "system-health",
        Server,
        "Monitor infrastructure and service health.",
      ),
      item(
        "Notifications",
        "notifications",
        Bell,
        "Manage operational alerts.",
      ),
      item("Settings", "settings", Settings, "Configure platform preferences."),
      item(
        "Help & Documentation",
        "help",
        CircleHelp,
        "Access platform documentation.",
      ),
      item(
        "Development Progress",
        "development",
        GitBranch,
        "Track implementation progress.",
      ),
    ],
  },
];

export const navigationItems = navigation.flatMap((group) => group.items);

export function getNavigationItem(pathname: string) {
  return navigationItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
}

export function getNavigationGroup(pathname: string) {
  return navigation.find((group) =>
    group.items.some(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    ),
  );
}
