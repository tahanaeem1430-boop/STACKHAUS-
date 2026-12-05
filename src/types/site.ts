export interface HeroMetric {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface HeroContent {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  imageUrl: string;
  metrics: HeroMetric[];
}

export interface ServiceCapability {
  id: string;
  number: string;
  title: string;
  summary: string;
  stackTags: string[];
  deliverable: string;
}

export interface PackageTier {
  id: string;
  tier: 'Basic' | 'Advanced' | 'Premium' | string;
  name: string;
  price: string;
  billingNote: string;
  timeline: string;
  description: string;
  features: string[];
  highlighted: boolean;
  ctaLabel: string;
}

export interface StoryCaseStudy {
  id: string;
  client: string;
  industry: string;
  title: string;
  outcomeMetric: string;
  timeframe: string;
  summary: string;
  challenge: string;
  solution: string;
  techStack: string[];
  imageUrl: string;
}

export interface ClientReview {
  id: string;
  authorName: string;
  role: string;
  company: string;
  rating: number;
  projectType: string;
  quote: string;
  outcome: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  published: boolean;
}

export interface SocialLink {
  id: string;
  platform: string;
  handle: string;
  url: string;
}

export interface ContactInfo {
  email: string;
  whatsapp: string;
  phone: string;
  location: string;
  responseTime: string;
  socialLinks: SocialLink[];
}

export interface AgentConfig {
  assistantName: string;
  welcomeMessage: string;
  agencyContextNote: string;
}

export interface SiteContent {
  brandName: string;
  tagline: string;
  hero: HeroContent;
  capabilities: ServiceCapability[];
  packages: PackageTier[];
  stories: StoryCaseStudy[];
  reviews: ClientReview[];
  blogPosts: BlogPost[];
  contact: ContactInfo;
  agent: AgentConfig;
}

export interface ClientInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  selectedPackage: string;
  message: string;
  createdAt: string;
}

export type SupportedLanguageCode = 'auto' | 'en' | 'ur' | 'hi' | 'ja' | 'de' | 'nl' | 'ar';
