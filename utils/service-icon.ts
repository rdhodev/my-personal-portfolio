export const SERVICE_ICON_OPTIONS = [
  "solar:code-2-bold-duotone",
  "solar:global-bold-duotone",
  "solar:palette-bold-duotone",
  "solar:smartphone-bold-duotone",
  "solar:server-bold-duotone",
  "solar:cart-large-4-bold-duotone",
  "solar:graph-up-bold-duotone",
  "solar:settings-bold-duotone",
  "solar:widget-5-bold-duotone",
  "solar:chart-2-bold-duotone",
  "solar:document-text-bold-duotone",
  "solar:star-bold-duotone",
  "solar:fire-bold-duotone",
  "solar:widget-4-bold-duotone",
];

const GENERIC_DEFAULT_ICONS = new Set([
  "",
  "solar:code-2-bold-duotone",
  "solar:widget-bold-duotone",
  "solar:widget-4-bold-duotone",
]);

const SERVICE_ICON_RULES: Array<{ keywords: string[]; icon: string }> = [
  {
    keywords: ["ui", "ux", "design", "desain", "figma", "prototype", "wireframe", "branding", "visual"],
    icon: "solar:palette-bold-duotone",
  },
  {
    keywords: ["mobile", "android", "ios", "flutter", "react native", "apk", "play store"],
    icon: "solar:smartphone-bold-duotone",
  },
  {
    keywords: ["ecommerce", "e-commerce", "toko", "shop", "store", "marketplace", "kasir", "pos", "payment"],
    icon: "solar:cart-large-4-bold-duotone",
  },
  {
    keywords: ["backend", "api", "server", "database", "cloud", "supabase", "devops", "hosting", "rest", "graphql"],
    icon: "solar:server-bold-duotone",
  },
  {
    keywords: ["seo", "analytics", "analitik", "marketing", "growth", "dashboard", "laporan", "report"],
    icon: "solar:graph-up-bold-duotone",
  },
  {
    keywords: ["maintenance", "maintain", "support", "bug", "fix", "perawatan", "optimasi", "optimize", "performance"],
    icon: "solar:settings-bold-duotone",
  },
  {
    keywords: ["ai", "machine learning", "ml", "automation", "otomasi", "bot", "chatbot", "llm"],
    icon: "solar:star-bold-duotone",
  },
  {
    keywords: ["landing page", "company profile", "profil perusahaan", "portfolio", "website", "situs"],
    icon: "solar:global-bold-duotone",
  },
  {
    keywords: ["consult", "konsultasi", "audit", "mentor", "review", "content", "artikel", "copywriting"],
    icon: "solar:document-text-bold-duotone",
  },
  {
    keywords: ["web", "frontend", "fullstack", "full-stack", "software", "aplikasi", "app", "system", "sistem"],
    icon: "solar:code-2-bold-duotone",
  },
];

function findMatchingIcons(title: string, description = ""): string[] {
  const titleLower = title.toLowerCase();
  const descLower = description.toLowerCase();
  const matches: string[] = [];

  for (const rule of SERVICE_ICON_RULES) {
    if (rule.keywords.some((kw) => titleLower.includes(kw))) {
      matches.push(rule.icon);
    }
  }
  for (const rule of SERVICE_ICON_RULES) {
    if (!matches.includes(rule.icon) && rule.keywords.some((kw) => descLower.includes(kw))) {
      matches.push(rule.icon);
    }
  }
  return matches;
}

/** Infers the most relevant Solar icon from a service title and description. */
export function inferServiceIcon(title: string, description = ""): string {
  return findMatchingIcons(title, description)[0] ?? "solar:widget-5-bold-duotone";
}

/** Resolves a service icon, using smart inference if none or a generic default is stored. */
export function resolveServiceIcon(service: { icon?: string | null; title: string; description?: string }): string {
  const stored = (service.icon ?? "").trim();
  if (!stored || GENERIC_DEFAULT_ICONS.has(stored)) {
    return inferServiceIcon(service.title, service.description);
  }
  return stored;
}

/** Resolves a unique icon for each service in a list so no two cards share the same icon. */
export function resolveUniqueServiceIcons<T extends { icon?: string | null; title: string; description?: string }>(
  items: T[]
): string[] {
  const used = new Set<string>();
  return items.map((item) => {
    const preferred = resolveServiceIcon(item);
    if (!used.has(preferred)) {
      used.add(preferred);
      return preferred;
    }

    const candidates = [
      ...findMatchingIcons(item.title, item.description),
      ...SERVICE_ICON_OPTIONS,
    ];
    const nextIcon = candidates.find((ico) => !used.has(ico)) ?? preferred;
    used.add(nextIcon);
    return nextIcon;
  });
}
