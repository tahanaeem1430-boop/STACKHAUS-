import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, BookOpen, Lock, Menu, Moon, Sun, X } from 'lucide-react';
import type { ContactInfo } from '../types/site';
import { formatWhatsAppUrl, type AppPage } from '../utils/siteLogic';

interface NavbarProps {
  brandName: string;
  blogCount: number;
  contact: ContactInfo;
  activePage: AppPage;
  theme: 'dark' | 'light';
  onToggleTheme: (next: 'dark' | 'light') => void;
  onNavigatePage: (page: AppPage) => void;
  onOpenBlog: () => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string; drawerLabel: string }> = [
  { id: 'overview', label: 'Overview', drawerLabel: 'Overview & 3D Studio' },
  { id: 'services', label: 'Services', drawerLabel: 'Packages & Capabilities' },
  { id: 'lab', label: '3D & D3 Lab', drawerLabel: 'Interactive 3D, D3 & Anime Lab' },
  { id: 'work', label: 'Work', drawerLabel: 'Our Stories & Client Reviews' },
];

export function Navbar({
  brandName,
  blogCount,
  contact,
  activePage,
  theme,
  onToggleTheme,
  onNavigatePage,
  onOpenBlog,
  onOpenAdmin,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handlePageClick = (page: AppPage) => {
    setDrawerOpen(false);
    onNavigatePage(page);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-black/10 dark:border-white/10 bg-[#F8F8F6]/92 dark:bg-[#07090E]/92 backdrop-blur-md transition-colors duration-200">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handlePageClick('overview');
            }}
            className="font-display text-lg font-bold tracking-tight text-[#0B0D12] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
          >
            {brandName}
          </a>

          {/* Zone 2: 4 concise single-line page links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePageClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 transition-colors underline-offset-8 ${
                    isActive
                      ? 'text-[#1D4ED8] dark:text-[#60A5FA] underline decoration-2'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white hover:underline'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA + Top-Right Three-Line Menu Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handlePageClick('contact')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              Start Project
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#111622] text-[#0B0D12] dark:text-white transition-colors hover:bg-[#0B0D12] hover:text-white dark:hover:bg-white dark:hover:text-[#0B0D12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Top-Right Menu Drawer (Pages, Dark/White Theme, Blog, Admin Portal) */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Site navigation menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/60"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-black/10 dark:border-white/15 bg-white dark:bg-[#0B0E16] p-6 text-[#0B0D12] dark:text-white shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-4">
                  <span className="font-display text-lg font-bold tracking-tight">
                    {brandName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-black/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                {/* Theme Mode Switcher inside Menu Drawer */}
                <div className="mt-5 rounded-xl border border-black/10 dark:border-white/10 bg-[#F8F8F6] dark:bg-[#121724] p-3">
                  <p className="text-xs font-medium text-[#475569] dark:text-slate-400 mb-2">
                    Surface Theme
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleTheme('dark')}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        theme === 'dark'
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#475569] dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dark Mode</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleTheme('light')}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        theme === 'light'
                          ? 'bg-[#0B0D12] text-white'
                          : 'text-[#475569] dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>White Mode</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 space-y-1">
                  <p className="px-3 pb-2 text-xs font-medium text-[#64748B] dark:text-slate-400">Pages</p>
                  {[
                    ...NAV_ITEMS,
                    { id: 'contact' as AppPage, label: 'Contact', drawerLabel: 'Consultation & Quote' },
                  ].map((item) => {
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handlePageClick(item.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#1D4ED8]/12 dark:bg-[#1D4ED8]/25 text-[#1D4ED8] dark:text-[#93C5FD]'
                            : 'hover:bg-black/5 dark:hover:bg-white/10'
                        }`}
                      >
                        <span>{item.drawerLabel}</span>
                        <ArrowUpRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 border-t border-black/10 dark:border-white/10 pt-6 space-y-3">
                  <p className="px-3 text-xs font-medium text-[#64748B] dark:text-slate-400">
                    Publishing & Management
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenBlog();
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-black/10 dark:border-white/15 bg-[#F8F8F6] dark:bg-white/5 px-4 py-3.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <span className="flex items-center gap-3 font-medium">
                      <BookOpen className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                      <span>Our Blog</span>
                    </span>
                    <span className="font-mono text-xs text-[#64748B] dark:text-slate-300 tabular-nums">
                      {blogCount} articles
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenAdmin();
                    }}
                    className="flex w-full items-center justify-between rounded-lg border border-[#3B82F6]/40 bg-[#1D4ED8]/10 dark:bg-[#1D4ED8]/25 px-4 py-3.5 text-left transition-colors hover:bg-[#1D4ED8]/20 dark:hover:bg-[#1D4ED8]/40"
                  >
                    <span className="flex items-center gap-3 font-medium">
                      <Lock className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                      <span>Admin Panel</span>
                    </span>
                    <span className="text-xs font-medium text-[#1D4ED8] dark:text-[#93C5FD]">
                      Edit Website
                    </span>
                  </button>
                </div>
              </div>

              <div className="mt-6 border-t border-black/10 dark:border-white/10 pt-4 text-xs text-[#64748B] dark:text-slate-400 space-y-2">
                <p>{contact.location}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <a href={`mailto:${contact.email}`} className="text-[#0B0D12] dark:text-slate-200 hover:underline">
                    {contact.email}
                  </a>
                  <span aria-hidden="true">·</span>
                  <a
                    href={formatWhatsAppUrl(contact.whatsapp, 'Hello STACKHAUS, I would like to discuss a project.')}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#0B0D12] dark:text-slate-200 hover:underline"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
