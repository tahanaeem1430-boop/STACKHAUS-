import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DEFAULT_SITE_CONTENT } from './data/defaultSiteData';
import type { PackageTier, SiteContent } from './types/site';
import { useMotionSensor } from './hooks/useMotionSensor';
import { formatRouteHash, parseRouteHash, type AppPage } from './utils/siteLogic';
import { Navbar } from './components/Navbar';
import { HeroParallax } from './components/HeroParallax';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { D3StackExplorer } from './components/D3StackExplorer';
import { ServicesAndPackages } from './components/ServicesAndPackages';
import { StoriesSection } from './components/StoriesSection';
import { ReviewsSection } from './components/ReviewsSection';
import { ContactSection } from './components/ContactAndFooter';
import { SiteFooter } from './components/SiteFooter';
import { BlogModal } from './components/BlogModal';
import { AdminPanel } from './components/AdminPanel';
import { GeminiAgentWidget } from './components/GeminiAgentWidget';

const THEME_STORAGE_KEY = 'stackhaus-theme';

function readInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage read failures in private browsing
  }
  return 'dark';
}

export default function App() {
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [theme, setTheme] = useState<'dark' | 'light'>(readInitialTheme);
  const [activePage, setActivePage] = useState<AppPage>(() =>
    typeof window !== 'undefined' ? parseRouteHash(window.location.hash) : 'overview'
  );
  const [blogOpen, setBlogOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [selectedPackageName, setSelectedPackageName] = useState('');
  const [prefillMessageNote, setPrefillMessageNote] = useState('');

  const sensor = useMotionSensor();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(parseRouteHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/site-content')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.hero) {
          setSiteContent(data as SiteContent);
        }
      })
      .catch(() => {
        // Fallback already initialized with DEFAULT_SITE_CONTENT
      });
    return () => {
      active = false;
    };
  }, []);

  const navigatePage = (page: AppPage) => {
    setActivePage(page);
    const targetHash = formatRouteHash(page);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectPackage = (pkg: PackageTier) => {
    setSelectedPackageName(`${pkg.tier} — ${pkg.name}`);
    navigatePage('contact');
  };

  const handleStartSimilarProject = (storyTitle: string) => {
    setPrefillMessageNote(`Interested in a project architecture similar to: "${storyTitle}".`);
    navigatePage('contact');
  };

  const publishedBlogCount = siteContent.blogPosts.filter((p) => p.published).length;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F6] dark:bg-[#07090E] text-[#0B0D12] dark:text-[#F1F5F9] transition-colors duration-200">
      <ScrollProgressBar />

      <Navbar
        brandName={siteContent.brandName}
        blogCount={publishedBlogCount}
        contact={siteContent.contact}
        activePage={activePage}
        theme={theme}
        onToggleTheme={setTheme}
        onNavigatePage={navigatePage}
        onOpenBlog={() => setBlogOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main className="flex-1 pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePage === 'overview' && (
              <HeroParallax
                hero={siteContent.hero}
                sensor={sensor}
                theme={theme}
                onToggleTheme={setTheme}
                onNavigatePage={navigatePage}
              />
            )}

            {activePage === 'services' && (
              <ServicesAndPackages
                capabilities={siteContent.capabilities}
                packages={siteContent.packages}
                selectedPackageName={selectedPackageName}
                theme={theme}
                onSelectPackage={handleSelectPackage}
                onRequestAudit={() => navigatePage('contact')}
              />
            )}

            {activePage === 'lab' && <D3StackExplorer sensor={sensor} theme={theme} />}

            {activePage === 'work' && (
              <section className="bg-[#F8F8F6] dark:bg-[#07090E] py-10 sm:py-14 transition-colors duration-200">
                <StoriesSection
                  stories={siteContent.stories}
                  theme={theme}
                  onStartSimilarProject={handleStartSimilarProject}
                />
                <ReviewsSection reviews={siteContent.reviews} theme={theme} />
              </section>
            )}

            {activePage === 'contact' && (
              <ContactSection
                brandName={siteContent.brandName}
                contact={siteContent.contact}
                packages={siteContent.packages}
                preselectedPackage={selectedPackageName}
                prefillMessageNote={prefillMessageNote}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <SiteFooter
        brandName={siteContent.brandName}
        tagline={siteContent.tagline}
        theme={theme}
        onToggleTheme={setTheme}
        onNavigatePage={navigatePage}
        onOpenBlog={() => setBlogOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <BlogModal
        open={blogOpen}
        posts={siteContent.blogPosts}
        onClose={() => setBlogOpen(false)}
        onBookConsultation={() => navigatePage('contact')}
      />

      <AdminPanel
        open={adminOpen}
        siteContent={siteContent}
        adminToken={adminToken}
        onAuthenticated={(token) => setAdminToken(token)}
        onLogout={() => setAdminToken(null)}
        onContentSaved={(updated) => setSiteContent(updated)}
        onClose={() => setAdminOpen(false)}
      />

      <GeminiAgentWidget agent={siteContent.agent} />
    </div>
  );
}
