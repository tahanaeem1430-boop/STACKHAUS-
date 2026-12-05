import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, BookOpen, X } from 'lucide-react';
import type { BlogPost } from '../types/site';

interface BlogModalProps {
  open: boolean;
  posts: BlogPost[];
  onClose: () => void;
  onBookConsultation: () => void;
}

export function BlogModal({ open, posts, onClose, onBookConsultation }: BlogModalProps) {
  const publishedPosts = useMemo(() => posts.filter((p) => p.published), [posts]);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(publishedPosts.map((p) => p.category)))],
    [publishedPosts]
  );

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return publishedPosts;
    return publishedPosts.filter((p) => p.category === selectedCategory);
  }, [publishedPosts, selectedCategory]);

  const activePost = useMemo(
    () => publishedPosts.find((p) => p.id === activePostId) ?? null,
    [publishedPosts, activePostId]
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="STACKHAUS Engineering and SEO Blog"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#090C12] text-[#0B0D12] dark:text-white shadow-2xl transition-colors duration-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 bg-white dark:bg-[#0D111A] px-5 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B0D12] dark:text-white sm:text-xl">
                    STACKHAUS Journal
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-slate-400">
                    Engineering notes on motion performance, Three.js, D3.js, Python & technical SEO
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close blog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 dark:border-white/15 bg-white dark:bg-[#121724] text-[#0B0D12] dark:text-white hover:bg-[#F1F5F9] dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-8">
              {activePost ? (
                <article className="mx-auto max-w-3xl">
                  <button
                    type="button"
                    onClick={() => setActivePostId(null)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>All Articles</span>
                  </button>

                  <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-slate-400">
                    <span className="font-semibold text-[#0B0D12] dark:text-white">{activePost.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePost.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePost.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activePost.author}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold text-[#0B0D12] dark:text-white sm:text-3xl">
                    {activePost.title}
                  </h3>

                  <div className="mt-6 aspect-[16/9] w-full overflow-hidden rounded-xl border border-black/10 dark:border-white/12 bg-[#0B0D12]">
                    {!failedImages[activePost.id] && activePost.imageUrl ? (
                      <img
                        src={activePost.imageUrl}
                        alt={activePost.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [activePost.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-end bg-gradient-to-br from-[#161B26] to-[#0B0D12] p-6 text-white">
                        <p className="font-display text-xl font-semibold">{activePost.category}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-7 space-y-4 text-base leading-relaxed text-[#1E293B] dark:text-slate-200">
                    {activePost.content.split('\n\n').map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6">
                    <div>
                      <p className="font-display text-base font-bold text-[#0B0D12] dark:text-white">
                        Want this architecture on your site?
                      </p>
                      <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                        Talk with STACKHAUS about implementing high-speed web engineering & SEO.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBookConsultation();
                      }}
                      className="rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
                    >
                      Start a Project
                    </button>
                  </div>
                </article>
              ) : (
                <>
                  {/* Category Filter Tabs */}
                  <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-black/5 dark:bg-white/5 p-1 w-fit">
                    {categories.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-white dark:bg-[#1D4ED8] text-[#0B0D12] dark:text-white shadow-xs'
                              : 'text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {filteredPosts.length === 0 ? (
                    <div className="mt-10 rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-8 text-center text-sm text-[#475569] dark:text-slate-400">
                      No published articles in this category yet. Publish articles from the Admin Panel.
                    </div>
                  ) : (
                    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {filteredPosts.map((post) => (
                        <article
                          key={post.id}
                          className="flex flex-col justify-between overflow-hidden rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A]"
                        >
                          <div>
                            <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B0D12]">
                              {!failedImages[post.id] && post.imageUrl ? (
                                <img
                                  src={post.imageUrl}
                                  alt={post.title}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedImages((prev) => ({ ...prev, [post.id]: true }))
                                  }
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-end bg-gradient-to-br from-[#161B26] to-[#0B0D12] p-5 text-white">
                                  <span className="font-mono text-xs text-slate-300">
                                    {post.category}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="p-5">
                              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#475569] dark:text-slate-400">
                                <span className="font-medium text-[#0B0D12] dark:text-white">{post.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{post.date}</span>
                                <span aria-hidden="true">·</span>
                                <span>{post.readTime}</span>
                              </div>
                              <h3 className="mt-2.5 font-display text-lg font-bold leading-snug text-[#0B0D12] dark:text-white">
                                {post.title}
                              </h3>
                              <p className="mt-2 text-sm leading-relaxed text-[#334155] dark:text-slate-300">
                                {post.excerpt}
                              </p>
                            </div>
                          </div>

                          <div className="border-t border-black/10 dark:border-white/10 px-5 py-3.5">
                            <button
                              type="button"
                              onClick={() => setActivePostId(post.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                            >
                              <span>Read Article</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
