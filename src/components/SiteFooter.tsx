import { Moon, Sun } from 'lucide-react';
import type { AppPage } from '../utils/siteLogic';

interface SiteFooterProps {
  brandName: string;
  tagline: string;
  theme: 'dark' | 'light';
  onToggleTheme: (next: 'dark' | 'light') => void;
  onNavigatePage: (page: AppPage) => void;
  onOpenBlog: () => void;
  onOpenAdmin: () => void;
}

export function SiteFooter({
  brandName,
  tagline,
  theme,
  onToggleTheme,
  onNavigatePage,
  onOpenBlog,
  onOpenAdmin,
}: SiteFooterProps) {
  return (
    <footer className="border-t border-black/10 dark:border-white/10 bg-white dark:bg-[#06080D] py-9 text-[#475569] dark:text-slate-400 transition-colors duration-200">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
            {brandName}
          </p>
          <p className="mt-1 text-xs">{tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <button type="button" onClick={() => onNavigatePage('overview')} className="hover:text-[#0B0D12] dark:hover:text-white">
            Overview
          </button>
          <button type="button" onClick={() => onNavigatePage('services')} className="hover:text-[#0B0D12] dark:hover:text-white">
            Services & Packages
          </button>
          <button type="button" onClick={() => onNavigatePage('lab')} className="hover:text-[#0B0D12] dark:hover:text-white">
            3D & D3 Lab
          </button>
          <button type="button" onClick={() => onNavigatePage('work')} className="hover:text-[#0B0D12] dark:hover:text-white">
            Stories & Reviews
          </button>
          <button type="button" onClick={() => onNavigatePage('contact')} className="hover:text-[#0B0D12] dark:hover:text-white">
            Contact
          </button>
          <button type="button" onClick={onOpenBlog} className="hover:text-[#0B0D12] dark:hover:text-white">
            Blog
          </button>
          <button type="button" onClick={onOpenAdmin} className="hover:text-[#0B0D12] dark:hover:text-white">
            Admin Portal
          </button>

          <button
            type="button"
            onClick={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex items-center gap-1.5 rounded-md border border-black/12 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#111622] px-2.5 py-1 text-[11px] font-medium text-[#0B0D12] dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>White Theme</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                <span>Dark Theme</span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs">© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
      </div>
    </footer>
  );
}
