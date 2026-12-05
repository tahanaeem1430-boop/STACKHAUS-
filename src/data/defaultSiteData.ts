import type { SiteContent } from '../types/site';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'STACKHAUS',
  tagline: 'Precision Web Engineering & Technical Search Architecture',
  hero: {
    eyebrow: 'Zurich · London · Global Remote',
    headline: 'High-Velocity Web Platforms Engineered to Rank and Convert',
    subheadline:
      'STACKHAUS designs and builds custom JavaScript interfaces, interactive D3.js data systems, semantic HTML5 foundations, and Python SEO automation pipelines built for measurable organic growth.',
    primaryCtaLabel: 'Explore Packages',
    secondaryCtaLabel: 'Inspect Tech Stack',
    imageUrl: '/src/assets/images/hero_stackhaus_studio_1796459587003.jpg',
    metrics: [
      {
        id: 'm-1',
        value: '0.7s',
        label: 'Median LCP Speed',
        detail: 'Edge-cached asset delivery',
      },
      {
        id: 'm-2',
        value: '+184%',
        label: 'Organic Traffic Lift',
        detail: '6-month client cohort median',
      },
      {
        id: 'm-3',
        value: '99/100',
        label: 'Core Web Vitals',
        detail: 'Zero-CLS layout engineering',
      },
      {
        id: 'm-4',
        value: '7',
        label: 'Agent Languages',
        detail: 'EN · UR · HI · JA · DE · NL · AR',
      },
    ],
  },
  capabilities: [
    {
      id: 'cap-1',
      number: '01',
      title: 'Custom Web Application Engineering',
      summary:
        'Bespoke TypeScript, React, and semantic HTML5 architectures engineered with GPU-composited parallax motion, modular state systems, and sub-second page transitions.',
      stackTags: ['HTML5', 'JavaScript', 'React', 'Motion'],
      deliverable: 'Production web platform with zero template bloat',
    },
    {
      id: 'cap-2',
      number: '02',
      title: 'Technical SEO & Search Infrastructure',
      summary:
        'Structured JSON-LD schema graphs, crawl-budget optimization, canonical taxonomy design, and automated Core Web Vitals telemetry that turn search engines into reliable acquisition channels.',
      stackTags: ['Schema.org', 'Core Web Vitals', 'OpenGraph'],
      deliverable: 'Full technical audit, schema deployment, and ranking roadmap',
    },
    {
      id: 'cap-3',
      number: '03',
      title: 'D3.js Interactive Data Visualizations',
      summary:
        'Custom D3.js force networks, hierarchical decision trees, and responsive SVG/Canvas storytelling components that translate complex product metrics into interactive clarity.',
      stackTags: ['D3.js', 'SVG', 'Interactive Telemetry'],
      deliverable: '60fps responsive data visualizations tailored to brand geometry',
    },
    {
      id: 'cap-4',
      number: '04',
      title: 'Python SEO & Content Automation',
      summary:
        'Server-side Python crawlers, log-file analyzers, automated keyword clustering, and programmatic landing page pipelines that scale organic visibility without manual bottlenecks.',
      stackTags: ['Python', 'REST APIs', 'Search Indexing'],
      deliverable: 'Automated index health monitoring and SERP intelligence scripts',
    },
  ],
  packages: [
    {
      id: 'pkg-basic',
      tier: 'Basic',
      name: 'Foundation Launch',
      price: '$1,450',
      billingNote: 'One-time project build',
      timeline: '2 Weeks Delivery',
      description:
        'Built for emerging businesses needing a fast, search-ready web presence with clean motion and mobile precision.',
      features: [
        'Up to 5 custom responsive pages in HTML5 & React',
        'On-page SEO architecture, meta tags & XML sitemap',
        'Mobile-first performance tuned for 95+ Lighthouse score',
        'Contact lead form with WhatsApp & email routing',
        '30 days post-launch technical support',
      ],
      highlighted: false,
      ctaLabel: 'Select Basic',
    },
    {
      id: 'pkg-advanced',
      tier: 'Advanced',
      name: 'Growth & Search Engine',
      price: '$3,200',
      billingNote: 'Most selected by scaling teams',
      timeline: '4 Weeks Delivery',
      description:
        'Full-motion bespoke website combined with D3 interactive components, CMS editing, and technical SEO growth engineering.',
      features: [
        'Up to 12 custom animated pages with smooth parallax depth',
        'Interactive D3.js visual component & custom motion sensors',
        'Full Admin CMS to edit copy, services, blog & reviews',
        'Schema.org JSON-LD + Python keyword & crawl audit',
        'Multilingual AI customer concierge integration',
        '60 days optimization & search ranking monitoring',
      ],
      highlighted: true,
      ctaLabel: 'Select Advanced',
    },
    {
      id: 'pkg-premium',
      tier: 'Premium',
      name: 'Enterprise Flagship',
      price: '$6,400',
      billingNote: 'Full-stack custom architecture',
      timeline: '6–8 Weeks Delivery',
      description:
        'End-to-end engineering partnership featuring custom full-stack APIs, multi-region SEO automation, and dedicated conversion engineering.',
      features: [
        'Unlimited modular pages, custom backend APIs & Python pipelines',
        'Bespoke D3.js analytics suites & sensor-reactive hero experiences',
        'International multi-language SEO (hreflang, localized schema)',
        'Custom Gemini AI specialist trained on your business catalog',
        'Dedicated performance SLA, A/B funnel tuning & quarterly sprints',
        '6 months priority engineering & SEO retainer included',
      ],
      highlighted: false,
      ctaLabel: 'Select Premium',
    },
  ],
  stories: [
    {
      id: 'story-1',
      client: 'Helvetia Ledger AG',
      industry: 'B2B Financial Software',
      title: 'Rebuilding a Legacy Portal into a Sub-Second D3 Analytics Flagship',
      outcomeMetric: '+215% Qualified Demo Requests in 5 Months',
      timeframe: '5 Months Post-Launch',
      summary:
        'Helvetia Ledger struggled with a 4.8-second mobile load time and stagnant non-branded search rankings across Europe.',
      challenge:
        'Their monolithic CMS shipped 3.4MB of render-blocking scripts, causing high bounce rates on mobile and preventing product comparison pages from indexing cleanly.',
      solution:
        'STACKHAUS engineered a lean JavaScript & semantic HTML5 frontend, replaced static PNG charts with live D3.js SVG trees, and deployed Python-automated schema validation across 140 landing pages.',
      techStack: ['JavaScript', 'D3.js', 'HTML5', 'Python SEO', 'JSON-LD'],
      imageUrl: '/src/assets/images/story_fintech_platform_1796459586023.jpg',
    },
    {
      id: 'story-2',
      client: 'Kanso Architectural Surfaces',
      industry: 'Luxury Retail & Showroom',
      title: 'Technical SEO & Motion Storytelling for an International Flagship Catalog',
      outcomeMetric: '3.4x Organic Revenue Growth in 6 Months',
      timeframe: '6 Months Post-Launch',
      summary:
        'Kanso needed an editorial web showroom that matched their physical travertine galleries without sacrificing Google Search speed.',
      challenge:
        'Previous agency builds relied on heavy video loops that stalled mobile browsers and lacked structured product schema for regional search visibility.',
      solution:
        'We crafted GPU-composited scroll parallax layers, responsive image pipelines, and localized Schema.org product feeds—cutting Largest Contentful Paint to 0.65 seconds.',
      techStack: ['Motion', 'React', 'Technical SEO', 'Edge Caching'],
      imageUrl: '/src/assets/images/story_ecommerce_seo_1796459587320.jpg',
    },
    {
      id: 'story-3',
      client: 'Nordic Freight Systems',
      industry: 'Logistics & Supply Chain',
      title: 'Programmatic Route Pages Powered by Python Indexing Pipelines',
      outcomeMetric: '42 Top-3 Commercial Keywords in 90 Days',
      timeframe: '90 Days Post-Launch',
      summary:
        'Captured high-intent B2B shipping routes across Germany, the Netherlands, and UAE with automated technical search architecture.',
      challenge:
        'Competitors dominated regional freight queries while Nordic Freight had zero dedicated landing architecture for port-to-port corridors.',
      solution:
        'STACKHAUS built a Python semantic clustering workflow paired with fast, cleanly structured route pages and multi-language concierge routing.',
      techStack: ['Python', 'Semantic HTML', 'International SEO', 'TypeScript'],
      imageUrl: '/src/assets/images/blog_web_architecture_1796459586489.jpg',
    },
  ],
  reviews: [
    {
      id: 'rev-1',
      authorName: 'Lukas Meyer',
      role: 'VP of Digital Growth',
      company: 'Helvetia Ledger AG',
      rating: 5,
      projectType: 'Enterprise Flagship',
      quote:
        'STACKHAUS cut our page load time from 4.8 seconds to under 0.7 seconds while transforming complex financial metrics into interactive D3 visuals our enterprise buyers actually explore.',
      outcome: '+215% organic pipeline in 5 months',
    },
    {
      id: 'rev-2',
      authorName: 'Amina Al-Mansoor',
      role: 'Managing Director',
      company: 'Kanso Architectural Surfaces',
      rating: 5,
      projectType: 'Growth & Search Engine',
      quote:
        'Every animation feels intentional and effortless on mobile. Within one quarter of launch, our non-branded Google traffic tripled and our showroom inquiries doubled.',
      outcome: '3.4x organic revenue growth',
    },
    {
      id: 'rev-3',
      authorName: 'Hendrik van Dijk',
      role: 'Head of Operations',
      company: 'Nordic Freight Systems',
      rating: 5,
      projectType: 'Enterprise Flagship',
      quote:
        'Their combination of Python SEO automation and clean frontend engineering is rare. The built-in admin panel also lets our marketing team publish new corridors in minutes.',
      outcome: '42 top-3 search rankings in 90 days',
    },
    {
      id: 'rev-4',
      authorName: 'Tariq Mahmood',
      role: 'Founder',
      company: 'Riva Commerce Labs',
      rating: 5,
      projectType: 'Growth & Search Engine',
      quote:
        'From schema markup to multilingual customer support, STACKHAUS delivered a flagship site that communicates technical authority the second a prospect lands.',
      outcome: '99/100 Core Web Vitals verified',
    },
  ],
  blogPosts: [
    {
      id: 'blog-1',
      title: 'Why GPU-Composited Parallax Outperforms Heavy JavaScript Scroll Libraries',
      category: 'Web Engineering',
      author: 'Saad & Taha · STACKHAUS Core',
      date: 'November 24, 2026',
      readTime: '5 min read',
      excerpt:
        'How animating transform and opacity with hardware-accelerated springs delivers 60fps scroll choreography without tanking Core Web Vitals.',
      content:
        'Modern visitors expect tactile depth, yet poorly engineered scroll effects are the number-one cause of jank and failing Interaction to Next Paint (INP) scores.\n\nAt STACKHAUS, we strictly bind scroll-linked parallax and pointer-reactive motion sensors to compositor-only properties—transform and opacity—avoiding layout thrashing on top, left, width, or height.\n\nCombined with reduced-motion fallbacks and lazy-hydrated media, our motion systems preserve a sub-second Largest Contentful Paint while still delivering unmistakable craftsmanship across desktop and mobile devices.',
      imageUrl: '/src/assets/images/blog_web_architecture_1796459586489.jpg',
      published: true,
    },
    {
      id: 'blog-2',
      title: 'Technical SEO Architecture: Combining Semantic HTML5, JSON-LD & Python Audits',
      category: 'Technical SEO',
      author: 'STACKHAUS Search Lab',
      date: 'November 12, 2026',
      readTime: '6 min read',
      excerpt:
        'Ranking in competitive commercial SERPs requires more than keywords—it demands machine-readable entity graphs and clean crawl budgets.',
      content:
        'Search engines evaluate your website as a structured knowledge graph before they ever score editorial copy. Missing canonical discipline, duplicate parameter URLs, or thin client-side rendering silently cap organic reach.\n\nOur Python audit scripts simulate search-bot crawls across every route, verifying HTTP status parity, heading hierarchy, internal link equity, and Schema.org JSON-LD validation.\n\nWhen semantic HTML5 structure meets fast edge delivery, organic visibility compounds month after month without paid ad dependency.',
      imageUrl: '/src/assets/images/blog_search_engineering_1796459586701.jpg',
      published: true,
    },
    {
      id: 'blog-3',
      title: 'Designing Interactive D3.js Decision Trees for High-Intent B2B Landing Pages',
      category: 'Data Visualization',
      author: 'STACKHAUS Architecture Team',
      date: 'October 29, 2026',
      readTime: '4 min read',
      excerpt:
        'Replacing static feature matrices with interactive D3 node explorers increases time-on-page and helps technical buyers self-qualify.',
      content:
        'Decision-makers evaluating software or engineering partners rarely read dense walls of bullet points. Instead, they want to inspect how your stack connects from interface to backend automation.\n\nBy pairing D3.js hierarchical layouts with crisp typography and keyboard-accessible node inspection, teams turn abstract technical capabilities into tangible, interactive proof right inside the viewport.',
      imageUrl: '/src/assets/images/story_fintech_platform_1796459586023.jpg',
      published: true,
    },
  ],
  contact: {
    email: 'hello@stackhaus.io',
    whatsapp: '+1 (555) 890-4312',
    phone: '+1 (555) 890-4312',
    location: 'Bahnhofstrasse 42, Zurich · Remote Worldwide',
    responseTime: 'Replies within 2 business hours',
    socialLinks: [
      {
        id: 'soc-1',
        platform: 'LinkedIn',
        handle: '@stackhaus-studio',
        url: 'https://linkedin.com',
      },
      {
        id: 'soc-2',
        platform: 'GitHub',
        handle: 'github.com/stackhaus',
        url: 'https://github.com',
      },
      {
        id: 'soc-3',
        platform: 'X',
        handle: '@stackhaus_dev',
        url: 'https://x.com',
      },
      {
        id: 'soc-4',
        platform: 'Instagram',
        handle: '@stackhaus.digital',
        url: 'https://instagram.com',
      },
    ],
  },
  agent: {
    assistantName: 'STACKHAUS AI Concierge',
    welcomeMessage:
      'Welcome to STACKHAUS. Ask me about our Basic, Advanced, or Premium packages, D3/Python engineering, or SEO services in English, اردو, हिन्दी, 日本語, Deutsch, Nederlands, or العربية.',
    agencyContextNote:
      'We specialize in custom high-motion websites, D3.js visualizations, JavaScript/HTML5 frontends, Python SEO pipelines, and full technical search optimization.',
  },
};
