import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BlogPost,
  ClientInquiry,
  ClientReview,
  PackageTier,
  ServiceCapability,
  SiteContent,
  StoryCaseStudy,
} from '../types/site';

interface AdminPanelProps {
  open: boolean;
  siteContent: SiteContent;
  adminToken: string | null;
  onAuthenticated: (token: string) => void;
  onLogout: () => void;
  onContentSaved: (updated: SiteContent) => void;
  onClose: () => void;
}

type AdminTab =
  | 'hero'
  | 'packages'
  | 'capabilities'
  | 'blog'
  | 'stories'
  | 'reviews'
  | 'contact'
  | 'inquiries';

export function AdminPanel({
  open,
  siteContent,
  adminToken,
  onAuthenticated,
  onLogout,
  onContentSaved,
  onClose,
}: AdminPanelProps) {
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('packages');
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [saveError, setSaveError] = useState('');

  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  const [newPasscode, setNewPasscode] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  useEffect(() => {
    if (!open || !adminToken) return;
    setLoadingInquiries(true);
    fetch('/api/admin/inquiries', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Session expired'))))
      .then((data) => {
        if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
      })
      .catch(() => {
        // Ignore silent fetch errors until user interacts
      })
      .finally(() => setLoadingInquiries(false));
  }, [open, adminToken]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!passcode.trim()) {
      setLoginError('Please enter the admin password.');
      return;
    }
    setLoggingIn(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await response.json();
      if (!response.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setPasscode('');
      onAuthenticated(data.token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSaveContent = async () => {
    if (!adminToken) return;
    setSaving(true);
    setSaveError('');
    setSaveNotice('');
    try {
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(draft),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) onLogout();
        throw new Error(data.error || 'Failed to save changes.');
      }
      onContentSaved(data as SiteContent);
      setSaveNotice('All website changes saved and published live.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!adminToken) return;
    setSaving(true);
    setSaveError('');
    setSaveNotice('');
    try {
      const response = await fetch('/api/admin/reset-content', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to reset defaults.');
      setDraft(data as SiteContent);
      onContentSaved(data as SiteContent);
      setSaveNotice('Restored default STACKHAUS content.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!adminToken) return;
    const response = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (response.ok) {
      const data = await response.json();
      setInquiries(data.inquiries ?? []);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setPasswordStatus('');
    if (newPasscode.trim().length < 6) {
      setPasswordStatus('New password must be at least 6 characters.');
      return;
    }
    const response = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ newPasscode }),
    });
    const data = await response.json();
    if (!response.ok) {
      setPasswordStatus(data.error || 'Failed to update password.');
    } else {
      setNewPasscode('');
      setPasswordStatus('Admin password updated on server.');
    }
  };

  const addPackage = () => {
    const item: PackageTier = {
      id: `pkg-${Date.now()}`,
      tier: 'Custom',
      name: 'New Service Package',
      price: '$2,500',
      billingNote: 'One-time build',
      timeline: '3 Weeks Delivery',
      description: 'Describe what this package delivers.',
      features: ['Responsive HTML5 & React architecture', 'Technical SEO optimization'],
      highlighted: false,
      ctaLabel: 'Select Package',
    };
    setDraft((prev) => ({ ...prev, packages: [...prev.packages, item] }));
  };

  const addCapability = () => {
    const item: ServiceCapability = {
      id: `cap-${Date.now()}`,
      number: `0${draft.capabilities.length + 1}`,
      title: 'New Engineering Capability',
      summary: 'Describe how STACKHAUS executes this capability.',
      stackTags: ['JavaScript', 'SEO'],
      deliverable: 'Production deliverable',
    };
    setDraft((prev) => ({ ...prev, capabilities: [...prev.capabilities, item] }));
  };

  const addBlogPost = () => {
    const item: BlogPost = {
      id: `blog-${Date.now()}`,
      title: 'New Technical Article',
      category: 'Web Engineering',
      author: 'STACKHAUS Editorial',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      readTime: '4 min read',
      excerpt: 'Concise summary of the article.',
      content: 'Write your full article content here.\n\nSeparate paragraphs with double line breaks.',
      imageUrl: '/src/assets/images/blog_web_architecture_1796459586489.jpg',
      published: true,
    };
    setDraft((prev) => ({ ...prev, blogPosts: [item, ...prev.blogPosts] }));
  };

  const addStory = () => {
    const item: StoryCaseStudy = {
      id: `story-${Date.now()}`,
      client: 'Client Name',
      industry: 'Industry',
      title: 'Case Study Headline',
      outcomeMetric: '+150% Organic Growth',
      timeframe: '4 Months Post-Launch',
      summary: 'Overview of the transformation.',
      challenge: 'What technical or SEO obstacle existed before?',
      solution: 'How STACKHAUS engineered the solution.',
      techStack: ['JavaScript', 'D3.js', 'Python SEO'],
      imageUrl: '/src/assets/images/story_fintech_platform_1796459586023.jpg',
    };
    setDraft((prev) => ({ ...prev, stories: [item, ...prev.stories] }));
  };

  const addReview = () => {
    const item: ClientReview = {
      id: `rev-${Date.now()}`,
      authorName: 'Client Name',
      role: 'Founder',
      company: 'Company Name',
      rating: 5,
      projectType: 'Advanced Package',
      quote: 'Share verified client feedback here.',
      outcome: 'Verified metric',
    };
    setDraft((prev) => ({ ...prev, reviews: [item, ...prev.reviews] }));
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="STACKHAUS Admin CMS Portal"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70"
          />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#090C12] text-[#0B0D12] dark:text-slate-100 shadow-2xl"
          >
            {/* Modal Top Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 bg-[#0B0D12] dark:bg-[#06080D] px-5 py-4 text-white sm:px-7">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold">STACKHAUS Admin Portal</h2>
                  <p className="text-xs text-slate-400">
                    Full live editor for services, pricing, blog, stories, reviews, and contact details
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {adminToken && (
                  <>
                    <button
                      type="button"
                      onClick={handleSaveContent}
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onLogout}
                      className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-300 hover:bg-white/10"
                    >
                      Sign Out
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Body: Auth Gate OR Full CMS */}
            {!adminToken ? (
              <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
                <form
                  onSubmit={handleLogin}
                  className="w-full max-w-md rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0D111A] p-7 shadow-sm"
                >
                  <div className="flex items-center gap-2.5 text-[#1D4ED8] dark:text-[#60A5FA]">
                    <KeyRound className="h-5 w-5" aria-hidden="true" />
                    <span className="text-xs font-semibold">Protected Administrator Access</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#0B0D12] dark:text-white">
                    Enter Admin Password
                  </h3>
                  <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                    Sign in to edit packages, pricing, blog articles, client stories, reviews, and contact info.
                  </p>

                  {loginError && (
                    <div
                      role="alert"
                      className="mt-4 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300"
                    >
                      {loginError}
                    </div>
                  )}

                  <div className="mt-5">
                    <label htmlFor="admin-password-input" className="block text-xs font-medium text-[#0B0D12] dark:text-slate-200">
                      Admin Password
                    </label>
                    <input
                      id="admin-password-input"
                      type="password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      autoFocus
                      placeholder="Enter password"
                      className="mt-1.5 w-full rounded-lg border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#121724] px-3.5 py-2.5 text-sm text-[#0B0D12] dark:text-white focus:border-[#1D4ED8] focus:bg-white dark:focus:bg-[#161D2E] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loggingIn}
                    className="mt-5 flex w-full items-center justify-center rounded-lg bg-[#0B0D12] dark:bg-[#1D4ED8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1E293B] dark:hover:bg-[#2563EB] disabled:opacity-60"
                  >
                    {loggingIn ? 'Verifying...' : 'Unlock Admin Portal'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
                {/* Sidebar Tabs */}
                <nav
                  aria-label="Admin sections"
                  className="flex shrink-0 gap-1 overflow-x-auto border-b border-black/10 dark:border-white/10 bg-white dark:bg-[#0D111A] p-3 md:w-56 md:flex-col md:border-r md:border-b-0"
                >
                  {[
                    { id: 'packages' as const, label: 'Packages & Pricing' },
                    { id: 'capabilities' as const, label: 'Services & Stack' },
                    { id: 'blog' as const, label: 'Blog Articles' },
                    { id: 'stories' as const, label: 'Our Stories' },
                    { id: 'reviews' as const, label: 'Client Reviews' },
                    { id: 'hero' as const, label: 'Brand & Hero' },
                    { id: 'contact' as const, label: 'Contact & Social' },
                    { id: 'inquiries' as const, label: `Inquiries (${inquiries.length}) & Security` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === tab.id
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#334155] dark:text-slate-300 hover:bg-[#F1F5F9] dark:hover:bg-white/10'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>

                {/* Editor Content Area */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">
                  {saveNotice && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span>{saveNotice}</span>
                    </div>
                  )}
                  {saveError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
                    >
                      {saveError}
                    </div>
                  )}

                  {/* TAB: PACKAGES */}
                  {activeTab === 'packages' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                          Edit Service Packages (Basic, Advanced, Premium)
                        </h3>
                        <button
                          type="button"
                          onClick={addPackage}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-xs font-semibold text-[#0B0D12] dark:text-white hover:bg-[#F1F5F9]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Package</span>
                        </button>
                      </div>

                      {draft.packages.map((pkg, idx) => (
                        <div key={pkg.id} className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                          <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
                            <span className="font-display font-bold text-sm text-[#0B0D12] dark:text-white">
                              {pkg.tier} — {pkg.name}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  packages: prev.packages.filter((item) => item.id !== pkg.id),
                                }))
                              }
                              aria-label={`Delete package ${pkg.name}`}
                              className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Tier Label
                              <input
                                type="text"
                                value={pkg.tier}
                                onChange={(e) => {
                                  const next = [...draft.packages];
                                  next[idx] = { ...pkg, tier: e.target.value };
                                  setDraft({ ...draft, packages: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Package Name
                              <input
                                type="text"
                                value={pkg.name}
                                onChange={(e) => {
                                  const next = [...draft.packages];
                                  next[idx] = { ...pkg, name: e.target.value };
                                  setDraft({ ...draft, packages: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Price
                              <input
                                type="text"
                                value={pkg.price}
                                onChange={(e) => {
                                  const next = [...draft.packages];
                                  next[idx] = { ...pkg, price: e.target.value };
                                  setDraft({ ...draft, packages: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Billing Note
                              <input
                                type="text"
                                value={pkg.billingNote}
                                onChange={(e) => {
                                  const next = [...draft.packages];
                                  next[idx] = { ...pkg, billingNote: e.target.value };
                                  setDraft({ ...draft, packages: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Timeline
                              <input
                                type="text"
                                value={pkg.timeline}
                                onChange={(e) => {
                                  const next = [...draft.packages];
                                  next[idx] = { ...pkg, timeline: e.target.value };
                                  setDraft({ ...draft, packages: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="flex items-center gap-2 pt-5 text-xs font-medium text-[#0B0D12] dark:text-white">
                              <input
                                type="checkbox"
                                checked={pkg.highlighted}
                                onChange={(e) => {
                                  const next = [...draft.packages];
                                  next[idx] = { ...pkg, highlighted: e.target.checked };
                                  setDraft({ ...draft, packages: next });
                                }}
                              />
                              <span>Featured Dark Card</span>
                            </label>
                          </div>

                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Description
                            <textarea
                              rows={2}
                              value={pkg.description}
                              onChange={(e) => {
                                const next = [...draft.packages];
                                next[idx] = { ...pkg, description: e.target.value };
                                setDraft({ ...draft, packages: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>

                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Features (one per line)
                            <textarea
                              rows={4}
                              value={pkg.features.join('\n')}
                              onChange={(e) => {
                                const next = [...draft.packages];
                                next[idx] = {
                                  ...pkg,
                                  features: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                                };
                                setDraft({ ...draft, packages: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 font-mono text-xs"
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB: CAPABILITIES */}
                  {activeTab === 'capabilities' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                          Edit Core Services & Capabilities
                        </h3>
                        <button
                          type="button"
                          onClick={addCapability}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-xs font-semibold text-[#0B0D12] dark:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Capability</span>
                        </button>
                      </div>

                      {draft.capabilities.map((cap, idx) => (
                        <div key={cap.id} className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="font-display text-sm font-bold">{cap.number}. {cap.title}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  capabilities: draft.capabilities.filter((c) => c.id !== cap.id),
                                })
                              }
                              className="text-xs text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Number
                              <input
                                type="text"
                                value={cap.number}
                                onChange={(e) => {
                                  const next = [...draft.capabilities];
                                  next[idx] = { ...cap, number: e.target.value };
                                  setDraft({ ...draft, capabilities: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300 sm:col-span-2">
                              Title
                              <input
                                type="text"
                                value={cap.title}
                                onChange={(e) => {
                                  const next = [...draft.capabilities];
                                  next[idx] = { ...cap, title: e.target.value };
                                  setDraft({ ...draft, capabilities: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                          </div>
                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Summary
                            <textarea
                              rows={2}
                              value={cap.summary}
                              onChange={(e) => {
                                const next = [...draft.capabilities];
                                next[idx] = { ...cap, summary: e.target.value };
                                setDraft({ ...draft, capabilities: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Deliverable Line
                              <input
                                type="text"
                                value={cap.deliverable}
                                onChange={(e) => {
                                  const next = [...draft.capabilities];
                                  next[idx] = { ...cap, deliverable: e.target.value };
                                  setDraft({ ...draft, capabilities: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Tech Tags (comma separated)
                              <input
                                type="text"
                                value={cap.stackTags.join(', ')}
                                onChange={(e) => {
                                  const next = [...draft.capabilities];
                                  next[idx] = {
                                    ...cap,
                                    stackTags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                                  };
                                  setDraft({ ...draft, capabilities: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB: BLOG */}
                  {activeTab === 'blog' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                          Manage Blog Articles
                        </h3>
                        <button
                          type="button"
                          onClick={addBlogPost}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-xs font-semibold text-[#0B0D12] dark:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>New Blog Post</span>
                        </button>
                      </div>

                      {draft.blogPosts.map((post, idx) => (
                        <div key={post.id} className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                          <div className="flex items-center justify-between border-b border-black/10 dark:border-white/10 pb-3">
                            <label className="flex items-center gap-2 text-xs font-semibold text-[#0B0D12] dark:text-white">
                              <input
                                type="checkbox"
                                checked={post.published}
                                onChange={(e) => {
                                  const next = [...draft.blogPosts];
                                  next[idx] = { ...post, published: e.target.checked };
                                  setDraft({ ...draft, blogPosts: next });
                                }}
                              />
                              <span>Published on Site</span>
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  blogPosts: draft.blogPosts.filter((p) => p.id !== post.id),
                                })
                              }
                              className="text-xs text-red-600 hover:underline"
                            >
                              Delete Post
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300 sm:col-span-2">
                              Title
                              <input
                                type="text"
                                value={post.title}
                                onChange={(e) => {
                                  const next = [...draft.blogPosts];
                                  next[idx] = { ...post, title: e.target.value };
                                  setDraft({ ...draft, blogPosts: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Category
                              <input
                                type="text"
                                value={post.category}
                                onChange={(e) => {
                                  const next = [...draft.blogPosts];
                                  next[idx] = { ...post, category: e.target.value };
                                  setDraft({ ...draft, blogPosts: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Author
                              <input
                                type="text"
                                value={post.author}
                                onChange={(e) => {
                                  const next = [...draft.blogPosts];
                                  next[idx] = { ...post, author: e.target.value };
                                  setDraft({ ...draft, blogPosts: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Date
                              <input
                                type="text"
                                value={post.date}
                                onChange={(e) => {
                                  const next = [...draft.blogPosts];
                                  next[idx] = { ...post, date: e.target.value };
                                  setDraft({ ...draft, blogPosts: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Read Time
                              <input
                                type="text"
                                value={post.readTime}
                                onChange={(e) => {
                                  const next = [...draft.blogPosts];
                                  next[idx] = { ...post, readTime: e.target.value };
                                  setDraft({ ...draft, blogPosts: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                          </div>

                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Excerpt
                            <textarea
                              rows={2}
                              value={post.excerpt}
                              onChange={(e) => {
                                const next = [...draft.blogPosts];
                                next[idx] = { ...post, excerpt: e.target.value };
                                setDraft({ ...draft, blogPosts: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>

                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Full Content
                            <textarea
                              rows={4}
                              value={post.content}
                              onChange={(e) => {
                                const next = [...draft.blogPosts];
                                next[idx] = { ...post, content: e.target.value };
                                setDraft({ ...draft, blogPosts: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB: STORIES */}
                  {activeTab === 'stories' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                          Edit Our Stories (Case Studies)
                        </h3>
                        <button
                          type="button"
                          onClick={addStory}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-xs font-semibold text-[#0B0D12] dark:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Story</span>
                        </button>
                      </div>

                      {draft.stories.map((story, idx) => (
                        <div key={story.id} className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="font-display text-sm font-bold">{story.client}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  stories: draft.stories.filter((s) => s.id !== story.id),
                                })
                              }
                              className="text-xs text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Client Name
                              <input
                                type="text"
                                value={story.client}
                                onChange={(e) => {
                                  const next = [...draft.stories];
                                  next[idx] = { ...story, client: e.target.value };
                                  setDraft({ ...draft, stories: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Industry
                              <input
                                type="text"
                                value={story.industry}
                                onChange={(e) => {
                                  const next = [...draft.stories];
                                  next[idx] = { ...story, industry: e.target.value };
                                  setDraft({ ...draft, stories: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300 sm:col-span-2">
                              Headline
                              <input
                                type="text"
                                value={story.title}
                                onChange={(e) => {
                                  const next = [...draft.stories];
                                  next[idx] = { ...story, title: e.target.value };
                                  setDraft({ ...draft, stories: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Outcome Metric
                              <input
                                type="text"
                                value={story.outcomeMetric}
                                onChange={(e) => {
                                  const next = [...draft.stories];
                                  next[idx] = { ...story, outcomeMetric: e.target.value };
                                  setDraft({ ...draft, stories: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Timeframe
                              <input
                                type="text"
                                value={story.timeframe}
                                onChange={(e) => {
                                  const next = [...draft.stories];
                                  next[idx] = { ...story, timeframe: e.target.value };
                                  setDraft({ ...draft, stories: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                          </div>
                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Summary
                            <textarea
                              rows={2}
                              value={story.summary}
                              onChange={(e) => {
                                const next = [...draft.stories];
                                next[idx] = { ...story, summary: e.target.value };
                                setDraft({ ...draft, stories: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB: REVIEWS */}
                  {activeTab === 'reviews' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                          Edit Client Reviews
                        </h3>
                        <button
                          type="button"
                          onClick={addReview}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-xs font-semibold text-[#0B0D12] dark:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Review</span>
                        </button>
                      </div>

                      {draft.reviews.map((rev, idx) => (
                        <div key={rev.id} className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="font-display text-sm font-bold">
                              {rev.authorName} · {rev.company}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  reviews: draft.reviews.filter((r) => r.id !== rev.id),
                                })
                              }
                              className="text-xs text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Author Name
                              <input
                                type="text"
                                value={rev.authorName}
                                onChange={(e) => {
                                  const next = [...draft.reviews];
                                  next[idx] = { ...rev, authorName: e.target.value };
                                  setDraft({ ...draft, reviews: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Role
                              <input
                                type="text"
                                value={rev.role}
                                onChange={(e) => {
                                  const next = [...draft.reviews];
                                  next[idx] = { ...rev, role: e.target.value };
                                  setDraft({ ...draft, reviews: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Company
                              <input
                                type="text"
                                value={rev.company}
                                onChange={(e) => {
                                  const next = [...draft.reviews];
                                  next[idx] = { ...rev, company: e.target.value };
                                  setDraft({ ...draft, reviews: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Project Type
                              <input
                                type="text"
                                value={rev.projectType}
                                onChange={(e) => {
                                  const next = [...draft.reviews];
                                  next[idx] = { ...rev, projectType: e.target.value };
                                  setDraft({ ...draft, reviews: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Outcome
                              <input
                                type="text"
                                value={rev.outcome}
                                onChange={(e) => {
                                  const next = [...draft.reviews];
                                  next[idx] = { ...rev, outcome: e.target.value };
                                  setDraft({ ...draft, reviews: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Rating (1–5)
                              <input
                                type="number"
                                min={1}
                                max={5}
                                value={rev.rating}
                                onChange={(e) => {
                                  const next = [...draft.reviews];
                                  next[idx] = {
                                    ...rev,
                                    rating: Math.max(1, Math.min(5, Number(e.target.value) || 5)),
                                  };
                                  setDraft({ ...draft, reviews: next });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                          </div>
                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Quote
                            <textarea
                              rows={2}
                              value={rev.quote}
                              onChange={(e) => {
                                const next = [...draft.reviews];
                                next[idx] = { ...rev, quote: e.target.value };
                                setDraft({ ...draft, reviews: next });
                              }}
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB: HERO & BRAND */}
                  {activeTab === 'hero' && (
                    <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                      <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                        Brand Identity & Hero Section
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                          Company / Brand Name
                          <input
                            type="text"
                            value={draft.brandName}
                            onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                          Footer Tagline
                          <input
                            type="text"
                            value={draft.tagline}
                            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="block text-xs font-medium text-[#334155] dark:text-slate-300 sm:col-span-2">
                          Hero Eyebrow Location Line
                          <input
                            type="text"
                            value={draft.hero.eyebrow}
                            onChange={(e) =>
                              setDraft({ ...draft, hero: { ...draft.hero, eyebrow: e.target.value } })
                            }
                            className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="block text-xs font-medium text-[#334155] dark:text-slate-300 sm:col-span-2">
                          Hero Headline
                          <input
                            type="text"
                            value={draft.hero.headline}
                            onChange={(e) =>
                              setDraft({ ...draft, hero: { ...draft.hero, headline: e.target.value } })
                            }
                            className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="block text-xs font-medium text-[#334155] dark:text-slate-300 sm:col-span-2">
                          Hero Subheadline
                          <textarea
                            rows={3}
                            value={draft.hero.subheadline}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                hero: { ...draft.hero, subheadline: e.target.value },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {/* TAB: CONTACT & SOCIAL */}
                  {activeTab === 'contact' && (
                    <div className="space-y-5">
                      <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                        <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                          Contact Information & WhatsApp
                        </h3>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Email Address
                            <input
                              type="email"
                              value={draft.contact.email}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  contact: { ...draft.contact, email: e.target.value },
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            WhatsApp Number
                            <input
                              type="text"
                              value={draft.contact.whatsapp}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  contact: { ...draft.contact, whatsapp: e.target.value },
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Phone Number
                            <input
                              type="text"
                              value={draft.contact.phone}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  contact: { ...draft.contact, phone: e.target.value },
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                          <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                            Office Location
                            <input
                              type="text"
                              value={draft.contact.location}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  contact: { ...draft.contact, location: e.target.value },
                                })
                              }
                              className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
                            Social Media Accounts
                          </h4>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                contact: {
                                  ...draft.contact,
                                  socialLinks: [
                                    ...draft.contact.socialLinks,
                                    {
                                      id: `soc-${Date.now()}`,
                                      platform: 'YouTube',
                                      handle: '@stackhaus',
                                      url: 'https://youtube.com',
                                    },
                                  ],
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add Social</span>
                          </button>
                        </div>

                        {draft.contact.socialLinks.map((soc, idx) => (
                          <div key={soc.id} className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-end">
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Platform
                              <input
                                type="text"
                                value={soc.platform}
                                onChange={(e) => {
                                  const next = [...draft.contact.socialLinks];
                                  next[idx] = { ...soc, platform: e.target.value };
                                  setDraft({
                                    ...draft,
                                    contact: { ...draft.contact, socialLinks: next },
                                  });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              Handle
                              <input
                                type="text"
                                value={soc.handle}
                                onChange={(e) => {
                                  const next = [...draft.contact.socialLinks];
                                  next[idx] = { ...soc, handle: e.target.value };
                                  setDraft({
                                    ...draft,
                                    contact: { ...draft.contact, socialLinks: next },
                                  });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                              URL
                              <input
                                type="url"
                                value={soc.url}
                                onChange={(e) => {
                                  const next = [...draft.contact.socialLinks];
                                  next[idx] = { ...soc, url: e.target.value };
                                  setDraft({
                                    ...draft,
                                    contact: { ...draft.contact, socialLinks: next },
                                  });
                                }}
                                className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  contact: {
                                    ...draft.contact,
                                    socialLinks: draft.contact.socialLinks.filter(
                                      (s) => s.id !== soc.id
                                    ),
                                  },
                                })
                              }
                              className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: INQUIRIES & SECURITY */}
                  {activeTab === 'inquiries' && (
                    <div className="space-y-6">
                      <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5">
                        <h3 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white">
                          Submitted Client Inquiries
                        </h3>
                        {loadingInquiries ? (
                          <p className="mt-3 text-xs text-[#475569] dark:text-slate-400">Loading inquiries...</p>
                        ) : inquiries.length === 0 ? (
                          <p className="mt-3 text-xs text-[#475569] dark:text-slate-400">
                            No project inquiries submitted yet. Leads submitted via the Contact form appear here.
                          </p>
                        ) : (
                          <div className="mt-4 space-y-3">
                            {inquiries.map((inq) => (
                              <div
                                key={inq.id}
                                className="flex flex-col justify-between gap-3 rounded-lg border border-black/10 dark:border-white/12 bg-[#F8F8F6] dark:bg-[#121724] p-4 sm:flex-row sm:items-start"
                              >
                                <div className="space-y-1 text-xs">
                                  <p className="font-semibold text-[#0B0D12] dark:text-white">
                                    {inq.name} · {inq.email}{' '}
                                    {inq.phone ? `· ${inq.phone}` : ''}
                                  </p>
                                  <p className="font-medium text-[#1D4ED8]">{inq.selectedPackage}</p>
                                  <p className="text-sm text-[#334155] dark:text-slate-300">{inq.message}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteInquiry(inq.id)}
                                  className="shrink-0 text-xs text-red-600 hover:underline"
                                >
                                  Delete
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-4">
                        <h3 className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
                          Gemini AI Concierge Settings
                        </h3>
                        <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                          Assistant Name
                          <input
                            type="text"
                            value={draft.agent.assistantName}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                agent: { ...draft.agent, assistantName: e.target.value },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                          Initial Greeting Message
                          <textarea
                            rows={2}
                            value={draft.agent.welcomeMessage}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                agent: { ...draft.agent, welcomeMessage: e.target.value },
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <form
                          onSubmit={handleChangePassword}
                          className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 space-y-3"
                        >
                          <h4 className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
                            Update Admin Password
                          </h4>
                          <input
                            type="password"
                            value={newPasscode}
                            onChange={(e) => setNewPasscode(e.target.value)}
                            placeholder="New password (min 6 characters)"
                            className="w-full rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2 text-sm"
                          />
                          {passwordStatus && (
                            <p className="text-xs text-[#1D4ED8]">{passwordStatus}</p>
                          )}
                          <button
                            type="submit"
                            className="rounded-lg bg-[#0B0D12] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B]"
                          >
                            Update Password
                          </button>
                        </form>

                        <div className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-5 flex flex-col justify-between space-y-3">
                          <div>
                            <h4 className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
                              Restore Default Content
                            </h4>
                            <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                              Reset all packages, blog posts, stories, and contact info back to initial STACKHAUS defaults.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleResetDefaults}
                            className="inline-flex w-fit items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reset to Defaults</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
