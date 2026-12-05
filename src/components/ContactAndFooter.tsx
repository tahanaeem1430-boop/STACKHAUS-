import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { ContactInfo, PackageTier } from '../types/site';
import { formatWhatsAppUrl, sanitizeExternalUrl, validateInquiry } from '../utils/siteLogic';

interface ContactSectionProps {
  brandName: string;
  contact: ContactInfo;
  packages: PackageTier[];
  preselectedPackage: string;
  prefillMessageNote?: string;
}

export function ContactSection({
  brandName,
  contact,
  packages,
  preselectedPackage,
  prefillMessageNote,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPackage, setSelectedPackage] = useState(
    preselectedPackage || 'Advanced — Growth & Search Engine'
  );
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedPackage) {
      setSelectedPackage(preselectedPackage);
    }
  }, [preselectedPackage]);

  useEffect(() => {
    if (prefillMessageNote) {
      setMessage(prefillMessageNote);
    }
  }, [prefillMessageNote]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitted(false);

    const validation = validateInquiry({
      name,
      email,
      phone,
      selectedPackage,
      message,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, selectedPackage, message }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        throw new Error(data.error || 'Could not send inquiry.');
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit form.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = formatWhatsAppUrl(
    contact.whatsapp,
    `Hello ${brandName}, I am interested in ${selectedPackage}.`
  );

  return (
    <section className="bg-[#F8F8F6] dark:bg-[#07090E] py-10 text-[#0B0D12] dark:text-white sm:py-14 transition-colors duration-200">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Info Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                Start a Project
              </p>
              <h1
                className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B0D12] dark:text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Book Your Architecture & SEO Consultation
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#475569] dark:text-slate-300 sm:text-base">
                Share your website goals, target markets, or technical challenges. Every contact detail below can also be updated anytime in the Admin Panel.
              </p>

              <div className="mt-7 space-y-4 border-t border-black/10 dark:border-white/10 pt-7 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">Email</p>
                    <a href={`mailto:${contact.email}`} className="font-medium hover:underline">
                      {contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">WhatsApp Direct</p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium hover:underline"
                    >
                      <span className="tabular-nums">{contact.whatsapp}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">Studio Line</p>
                    <p className="font-medium tabular-nums">{contact.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">Location & SLA</p>
                    <p className="font-medium">{contact.location}</p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">{contact.responseTime}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-black/10 dark:border-white/10 pt-5">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                Social Channels
              </p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {contact.socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={sanitizeExternalUrl(social.url)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#0B0D12] dark:text-slate-200 transition-colors hover:underline"
                  >
                    <span>{social.platform}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#64748B] dark:text-slate-400" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-xl border border-black/10 dark:border-white/12 bg-white dark:bg-[#0D111A] p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold">Request a Proposal</h2>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Your submission is stored securely and appears immediately in the STACKHAUS Admin Portal.
              </p>

              {submitted && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-lg border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/50 p-4 text-sm text-emerald-900 dark:text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Project brief received</p>
                    <p className="mt-0.5 text-xs text-emerald-700 dark:text-emerald-300">
                      Thank you. Our team will respond within 2 business hours, or you can message us directly on WhatsApp.
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mt-5 rounded-lg border border-red-500/40 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-700 dark:text-red-200"
                >
                  {submitError}
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Saad Khan"
                    className="mt-1.5 w-full rounded-lg border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#07090E] px-3.5 py-2.5 text-sm text-[#0B0D12] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                    Work Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-lg border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#07090E] px-3.5 py-2.5 text-sm text-[#0B0D12] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                    WhatsApp / Phone (optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 890 4312"
                    className="mt-1.5 w-full rounded-lg border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#07090E] px-3.5 py-2.5 text-sm text-[#0B0D12] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="contact-package" className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                    Package Tier
                  </label>
                  <select
                    id="contact-package"
                    value={selectedPackage}
                    onChange={(e) => setSelectedPackage(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#07090E] px-3.5 py-2.5 text-sm text-[#0B0D12] dark:text-white focus:border-[#3B82F6] focus:outline-none"
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={`${pkg.tier} — ${pkg.name}`}>
                        {pkg.tier} — {pkg.name} ({pkg.price})
                      </option>
                    ))}
                    <option value="Custom Enterprise Scope">Custom Enterprise Scope</option>
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#334155] dark:text-slate-300">
                  Project Scope & Objectives
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your website, desired animations, Three.js/D3/Python needs, and SEO goals..."
                  className="mt-1.5 w-full rounded-lg border border-black/15 dark:border-white/15 bg-[#F8F8F6] dark:bg-[#07090E] px-3.5 py-2.5 text-sm text-[#0B0D12] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                />
                {errors.message && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{errors.message}</p>}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] dark:text-slate-300 hover:text-[#0B0D12] dark:hover:text-white hover:underline"
                >
                  <MessageCircle className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
                  <span>Or chat on WhatsApp</span>
                </a>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {submitting ? 'Sending Brief...' : 'Submit Project Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
