import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, MessageSquare, Send, X } from 'lucide-react';
import type { AgentConfig, SupportedLanguageCode } from '../types/site';
import { detectLanguageHint, isRtlLanguage } from '../utils/siteLogic';

interface GeminiAgentWidgetProps {
  agent: AgentConfig;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  rtl: boolean;
}

const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguageCode; label: string }> = [
  { code: 'auto', label: 'Auto' },
  { code: 'en', label: 'English' },
  { code: 'ur', label: 'اردو' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ja', label: '日本語' },
  { code: 'de', label: 'Deutsch' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'ar', label: 'العربية' },
];

const STARTER_PROMPTS = [
  'Compare Basic, Advanced & Premium packages',
  'ویب سائٹ اور SEO پیکیجز کی تفصیل بتائیں',
  'أريد معرفة أسعار تطوير المواقع و SEO',
  '日本語でSEOパッケージについて教えてください',
];

export function GeminiAgentWidget({ agent }: GeminiAgentWidgetProps) {
  const [open, setOpen] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguageCode>('auto');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: agent.welcomeMessage,
      rtl: false,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === 'welcome' ? { ...m, text: agent.welcomeMessage } : m))
    );
  }, [agent.welcomeMessage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setErrorMsg('');
    const detected = preferredLanguage === 'auto' ? detectLanguageHint(trimmed) : preferredLanguage;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      rtl: isRtlLanguage(trimmed) || isRtlLanguage(detected),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          preferredLanguage,
          history: nextHistory
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'AI Assistant could not respond right now.');
      }

      const replyText = String(data.reply);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: replyText,
          rtl: isRtlLanguage(replyText) || isRtlLanguage(preferredLanguage),
        },
      ]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI Assistant.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="STACKHAUS Multilingual AI Concierge"
            className="mb-3 flex h-[72vh] max-h-[580px] w-[calc(100vw-2rem)] max-w-[410px] flex-col overflow-hidden rounded-xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#0D111A] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 bg-[#0B0D12] dark:bg-[#06080D] border-b border-white/10 px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <Globe className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold">{agent.assistantName}</p>
                  <p className="truncate text-[11px] text-slate-300">
                    EN · اردو · हिन्दी · 日本語 · DE · NL · العربية
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Concierge"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Language Mode Selector */}
            <div className="flex flex-wrap items-center gap-1 border-b border-black/10 dark:border-white/10 bg-[#F8F8F6] dark:bg-[#090C12] px-3 py-2">
              {LANGUAGE_OPTIONS.map((lang) => {
                const active = preferredLanguage === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setPreferredLanguage(lang.code)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-white dark:bg-[#121724] text-[#334155] dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-[#0D111A]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    dir={msg.rtl ? 'rtl' : 'ltr'}
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'border border-black/10 dark:border-white/12 bg-[#F8F8F6] dark:bg-[#121724] text-[#0B0D12] dark:text-slate-100'
                    }`}
                  >
                    {msg.text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
                      part.startsWith('**') && part.endsWith('**') ? (
                        <strong key={idx} className="font-semibold">
                          {part.slice(2, -2)}
                        </strong>
                      ) : (
                        <span key={idx}>{part}</span>
                      )
                    )}
                  </div>
                </div>
              ))}

              {messages.length === 1 && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">Quick multilingual prompts</p>
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      dir={isRtlLanguage(prompt) ? 'rtl' : 'ltr'}
                      className="block w-full rounded-lg border border-black/10 dark:border-white/12 bg-[#F8F8F6] dark:bg-[#121724] px-3 py-2 text-left text-xs text-[#0B0D12] dark:text-slate-200 transition-colors hover:bg-[#EFF6FF] dark:hover:bg-[#1E293B]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {sending && (
                <div className="flex justify-start">
                  <div className="rounded-xl border border-black/10 dark:border-white/12 bg-[#F8F8F6] dark:bg-[#121724] px-3.5 py-2.5 text-xs text-[#475569] dark:text-slate-300">
                    Thinking...
                  </div>
                </div>
              )}

              {errorMsg && (
                <div role="alert" className="rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
                  {errorMsg}
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="border-t border-black/10 dark:border-white/10 bg-[#F8F8F6] dark:bg-[#090C12] p-3">
              <div className="flex items-center gap-2">
                <label htmlFor="ai-concierge-input" className="sr-only">
                  Ask STACKHAUS AI Concierge in any supported language
                </label>
                <input
                  id="ai-concierge-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  dir={isRtlLanguage(input) || isRtlLanguage(preferredLanguage) ? 'rtl' : 'ltr'}
                  placeholder="Ask in English, اردو, हिन्दी, 日本語, DE, NL, العربية..."
                  className="flex-1 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#121724] px-3 py-2.5 text-xs text-[#0B0D12] dark:text-white placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1D4ED8] text-white transition-colors hover:bg-[#2563EB] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Always-present compact launcher button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Minimize AI Assistant' : 'Open STACKHAUS Multilingual AI Assistant'}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0D12]"
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>{open ? 'Hide AI Agent' : 'Ask STACKHAUS AI'}</span>
        </button>
      </div>
    </div>
  );
}
