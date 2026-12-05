import type { ClientInquiry, PackageTier, SiteContent, SupportedLanguageCode } from '../types/site';

export interface StackTreeNode {
  name: string;
  category: string;
  summary: string;
  metric: string;
  deliverables: string[];
  children?: StackTreeNode[];
}

export function buildStackTreeData(): StackTreeNode {
  return {
    name: 'STACKHAUS Core',
    category: 'Architecture',
    summary: 'Unified engineering platform uniting motion UI, search architecture, and backend automation.',
    metric: '99/100 Lighthouse',
    deliverables: ['Edge-first delivery', 'Zero-CLS layout system', 'Full Admin CMS'],
    children: [
      {
        name: 'D3.js & Motion',
        category: 'Interactive Layer',
        summary: 'Data-driven D3 trees, GPU-composited parallax, and motion-sensor spatial physics.',
        metric: '60fps Compositor',
        deliverables: ['D3.hierarchy & Bezier links', 'Pointer & gyro tilt physics', 'Reduced-motion safe'],
        children: [
          {
            name: 'Parallax Engine',
            category: 'Motion',
            summary: 'Scroll-linked depth transforms running strictly on GPU transform/opacity.',
            metric: '< 16ms Frame',
            deliverables: ['Scroll spring smoothing', 'Viewport intersection triggers'],
          },
          {
            name: 'D3 Visualizers',
            category: 'D3.js',
            summary: 'Interactive SVG hierarchies and real-time KPI graphs with accessible focus states.',
            metric: 'Responsive SVG',
            deliverables: ['Node drill-down', 'Tabular numeric scales'],
          },
        ],
      },
      {
        name: 'JavaScript & HTML5',
        category: 'Frontend Core',
        summary: 'Type-safe React 19 & semantic HTML5 engineered for instant interactivity.',
        metric: '0.7s Median LCP',
        deliverables: ['Semantic landmark DOM', 'WCAG AA contrast', 'Modular bundle splitting'],
        children: [
          {
            name: 'Semantic Markup',
            category: 'HTML5',
            summary: 'Clean heading hierarchies, ARIA-compliant drawers, and structured schema hooks.',
            metric: '100% Crawl Parity',
            deliverables: ['JSON-LD Schema', 'OpenGraph & Twitter cards'],
          },
          {
            name: 'Multilingual AI',
            category: 'Gemini Agent',
            summary: '7-language conversational concierge synced live with STACKHAUS package pricing.',
            metric: '7 Languages',
            deliverables: ['EN · UR · HI · JA · DE · NL · AR', 'Auto RTL script alignment'],
          },
        ],
      },
      {
        name: 'Python & SEO Lab',
        category: 'Search & Automation',
        summary: 'Python crawl diagnostics, technical indexing workflows, and SERP rank intelligence.',
        metric: '+184% Organic Lift',
        deliverables: ['Automated site audits', 'Log-file crawl analysis', 'Hreflang orchestration'],
        children: [
          {
            name: 'Search Indexing',
            category: 'Technical SEO',
            summary: 'Canonical architecture, XML sitemap automation, and structured rich snippets.',
            metric: 'Zero Crawl Traps',
            deliverables: ['Core Web Vitals tuning', 'Entity graph markup'],
          },
          {
            name: 'Python Pipelines',
            category: 'Python',
            summary: 'Keyword clustering, metadata QA bots, and programmatic landing templates.',
            metric: 'Automated QA',
            deliverables: ['Broken-link scanners', 'SERP telemetry exports'],
          },
        ],
      },
    ],
  };
}

export function isRtlLanguage(input: string): boolean {
  if (!input) return false;
  const trimmed = input.trim().toLowerCase();
  if (trimmed === 'ar' || trimmed === 'ur' || trimmed === 'arabic' || trimmed === 'urdu') {
    return true;
  }
  // Arabic & Urdu Unicode ranges (\u0600-\u06FF, \u0750-\u077F, \uFB50-\uFDFF, \uFE70-\uFEFF)
  return /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(input);
}

export function detectLanguageHint(text: string): SupportedLanguageCode {
  const sample = text.trim();
  if (!sample) return 'en';

  // Japanese Hiragana / Katakana / Kanji
  if (/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(sample)) {
    return 'ja';
  }
  // Hindi Devanagari
  if (/[\u0900-\u097F]/.test(sample)) {
    return 'hi';
  }
  // Urdu specific Arabic-script characters (پ چ ژ گ ٹ ڈ ڑ ں ہ ے)
  if (/[\u067E\u0686\u0698\u06AF\u0679\u0688\u0691\u06BA\u06C1\u06D2]/.test(sample)) {
    return 'ur';
  }
  // Arabic script
  if (/[\u0600-\u06FF]/.test(sample)) {
    return 'ar';
  }

  const lower = sample.toLowerCase();
  // Dutch indicators
  if (/\b(hallo|goedendag|graag|prijs|pakket|website|bedrijf|zoekmachine|alsjeblieft|bedankt|hoeveel)\b/.test(lower)) {
    if (/\b(goedendag|graag|alsjeblieft|bedankt|bedrijf|hoeveel|zoekmachine)\b/.test(lower)) {
      return 'nl';
    }
  }
  // German indicators
  if (/[äöüß]/.test(lower) || /\b(guten|danke|bitte|preis|preise|paket|pakete|webseite|entwicklung|suchmaschinen|kosten|können|möchte)\b/.test(lower)) {
    return 'de';
  }
  // Roman Urdu indicators
  if (/\b(salam|assalam|kya|kaise|mujhe|humain|chahiye|kitne|qeemat|keemat|karna|banwani|hai|hain|shukriya)\b/.test(lower)) {
    return 'ur';
  }
  // Roman Hindi indicators
  if (/\b(namaste|dhanyawad|kripaya|kitna|chahie|banwana|kaise)\b/.test(lower)) {
    return 'hi';
  }

  return 'en';
}

export function validateInquiry(input: {
  name: string;
  email: string;
  phone?: string;
  selectedPackage?: string;
  message: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const name = (input.name ?? '').trim();
  const email = (input.email ?? '').trim();
  const phone = (input.phone ?? '').trim();
  const message = (input.message ?? '').trim();

  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone && !/^[+\d\s().-]{7,24}$/.test(phone)) {
    errors.phone = 'Please enter a valid phone or WhatsApp number.';
  }
  if (message.length < 10) {
    errors.message = 'Please include a short project brief (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatWhatsAppUrl(rawPhone: string, prefillText?: string): string {
  const digits = (rawPhone ?? '').replace(/[^\d]/g, '');
  if (!digits) return '#contact';
  const base = `https://wa.me/${digits}`;
  if (prefillText && prefillText.trim()) {
    return `${base}?text=${encodeURIComponent(prefillText.trim())}`;
  }
  return base;
}

export function sanitizeExternalUrl(rawUrl: string): string {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return parsed.toString();
    }
    return '#';
  } catch {
    return '#';
  }
}

export function formatPackageSummaryForPrompt(packages: PackageTier[]): string {
  return packages
    .map(
      (pkg) =>
        `- ${pkg.tier} (${pkg.name}): ${pkg.price} (${pkg.billingNote}, ${pkg.timeline}). ${pkg.description} Features: ${pkg.features.join('; ')}`
    )
    .join('\n');
}

export function mergeSiteContent(base: SiteContent, incoming: Partial<SiteContent> | null | undefined): SiteContent {
  if (!incoming || typeof incoming !== 'object') return base;
  return {
    brandName: typeof incoming.brandName === 'string' && incoming.brandName.trim() ? incoming.brandName : base.brandName,
    tagline: typeof incoming.tagline === 'string' && incoming.tagline.trim() ? incoming.tagline : base.tagline,
    hero: {
      ...base.hero,
      ...(incoming.hero ?? {}),
      metrics: Array.isArray(incoming.hero?.metrics) ? incoming.hero.metrics : base.hero.metrics,
    },
    capabilities: Array.isArray(incoming.capabilities) ? incoming.capabilities : base.capabilities,
    packages: Array.isArray(incoming.packages) ? incoming.packages : base.packages,
    stories: Array.isArray(incoming.stories) ? incoming.stories : base.stories,
    reviews: Array.isArray(incoming.reviews) ? incoming.reviews : base.reviews,
    blogPosts: Array.isArray(incoming.blogPosts) ? incoming.blogPosts : base.blogPosts,
    contact: {
      ...base.contact,
      ...(incoming.contact ?? {}),
      socialLinks: Array.isArray(incoming.contact?.socialLinks)
        ? incoming.contact.socialLinks
        : base.contact.socialLinks,
    },
    agent: {
      ...base.agent,
      ...(incoming.agent ?? {}),
    },
  };
}

export function createInquiryRecord(
  input: Omit<ClientInquiry, 'id' | 'createdAt'>,
  nowIso = new Date().toISOString()
): ClientInquiry {
  return {
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    selectedPackage: input.selectedPackage.trim() || 'General Consultation',
    message: input.message.trim(),
    createdAt: nowIso,
  };
}

export interface TiltTransform {
  rotateX: number;
  rotateY: number;
  glowX: number;
  glowY: number;
}

export function computeTiltTransform(x: number, y: number, maxDeg = 8): TiltTransform {
  const clampedX = Math.max(-1, Math.min(1, Number.isFinite(x) ? x : 0));
  const clampedY = Math.max(-1, Math.min(1, Number.isFinite(y) ? y : 0));
  const safeMax = Math.max(0, Math.min(20, Number.isFinite(maxDeg) ? maxDeg : 8));
  return {
    rotateX: Number((-clampedY * safeMax).toFixed(2)),
    rotateY: Number((clampedX * safeMax).toFixed(2)),
    glowX: Number((50 + clampedX * 42).toFixed(1)),
    glowY: Number((50 + clampedY * 42).toFixed(1)),
  };
}

export interface SeoVelocityPoint {
  month: string;
  label: string;
  legacyTraffic: number;
  stackhausTraffic: number;
  legacyLcpMs: number;
  stackhausLcpMs: number;
}

export function buildSeoVelocityData(): SeoVelocityPoint[] {
  return [
    { month: 'M1', label: 'Month 1 · Audit & Foundation', legacyTraffic: 100, stackhausTraffic: 118, legacyLcpMs: 3400, stackhausLcpMs: 1450 },
    { month: 'M2', label: 'Month 2 · Motion & Schema', legacyTraffic: 102, stackhausTraffic: 156, legacyLcpMs: 3350, stackhausLcpMs: 1050 },
    { month: 'M3', label: 'Month 3 · Python Crawl Sync', legacyTraffic: 105, stackhausTraffic: 204, legacyLcpMs: 3300, stackhausLcpMs: 880 },
    { month: 'M4', label: 'Month 4 · Cluster Authority', legacyTraffic: 107, stackhausTraffic: 248, legacyLcpMs: 3280, stackhausLcpMs: 790 },
    { month: 'M5', label: 'Month 5 · Core Web Vitals 99', legacyTraffic: 108, stackhausTraffic: 271, legacyLcpMs: 3250, stackhausLcpMs: 720 },
    { month: 'M6', label: 'Month 6 · Compounding SERP', legacyTraffic: 110, stackhausTraffic: 294, legacyLcpMs: 3220, stackhausLcpMs: 690 },
  ];
}

export interface PipelineStage {
  id: string;
  step: string;
  title: string;
  duration: string;
  summary: string;
  stack: string;
  outputMetric: string;
}

export function buildDeliveryPipelineStages(): PipelineStage[] {
  return [
    {
      id: 'stage-audit',
      step: '01',
      title: 'Python Crawl & Telemetry Audit',
      duration: 'Days 1–3',
      summary: 'Automated Python crawlers inspect indexation traps, duplicate metadata, bundle bloat, and Core Web Vitals bottlenecks before a single pixel ships.',
      stack: 'Python · Screaming Frog API · Lighthouse CI',
      outputMetric: '100% URL Inventory Mapped',
    },
    {
      id: 'stage-motion',
      step: '02',
      title: 'Motion & Sensor Prototyping',
      duration: 'Days 4–8',
      summary: 'Interactive parallax depths, 3D tilt choreography, and pointer/gyroscope physics are calibrated strictly on GPU transform and opacity layers.',
      stack: 'Motion · HTML5 Canvas · Sensor Physics',
      outputMetric: '60fps Zero-CLS Motion',
    },
    {
      id: 'stage-build',
      step: '03',
      title: 'D3.js & Full-Stack Engineering',
      duration: 'Days 9–16',
      summary: 'Modular React 19 interfaces, live D3 hierarchies and velocity splines, server-persisted Admin CMS routes, and Gemini multilingual endpoints come together.',
      stack: 'JavaScript · TypeScript · D3.js · Express',
      outputMetric: '0.7s Median LCP Target',
    },
    {
      id: 'stage-seo',
      step: '04',
      title: 'Semantic SEO & Launch Calibration',
      duration: 'Days 17–21',
      summary: 'JSON-LD schema graphs, hreflang routing, OpenGraph previews, and automated rank-tracking hooks verify every page passes search parity checks.',
      stack: 'HTML5 Schema · XML Sitemaps · Python QA',
      outputMetric: '+184% Organic Lift Benchmark',
    },
  ];
}

export type AppPage = 'overview' | 'services' | 'lab' | 'work' | 'contact';

const VALID_PAGES: AppPage[] = ['overview', 'services', 'lab', 'work', 'contact'];

export function parseRouteHash(hash: string): AppPage {
  const cleaned = (hash ?? '').replace(/^#\/?/, '').trim().toLowerCase();
  if ((VALID_PAGES as string[]).includes(cleaned)) {
    return cleaned as AppPage;
  }
  return 'overview';
}

export function formatRouteHash(page: AppPage): string {
  return page === 'overview' ? '#/' : `#/${page}`;
}


