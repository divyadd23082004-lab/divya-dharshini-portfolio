import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Code2,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { submitPortfolioEnquiry } from '../../services/portfolioService';
import type { ContactSettings, OpportunityType } from '../../types/portfolio';

interface ContactSectionProps {
  contact: ContactSettings;
}

interface FieldErrors {
  fullName?: string;
  email?: string;
  opportunityTitle?: string;
  opportunityType?: string;
  websiteUrl?: string;
  message?: string;
}

const OPPORTUNITY_TYPES: OpportunityType[] = [
  'Full-time Job',
  'Internship',
  'Freelance',
  'Collaboration',
  'Other',
];

const COOLDOWN_MS = 60_000;
const LAST_SUBMIT_KEY = 'dd_enquiry_last_submit';

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ContactSection({ contact }: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [opportunityTitle, setOpportunityTitle] = useState('');
  const [opportunityType, setOpportunityType] = useState<OpportunityType>('Full-time Job');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [message, setMessage] = useState('');
  // Honeypot anti-spam trap field (hidden from real users)
  const [honeypot, setHoneypot] = useState('');

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    type: 'success' | 'mailto' | 'error';
    text: string;
  } | null>(null);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (opportunityTitle.trim().length < 2) {
      next.opportunityTitle = 'Please enter the job role or opportunity title.';
    }
    if (!OPPORTUNITY_TYPES.includes(opportunityType)) {
      next.opportunityType = 'Please select a valid opportunity type.';
    }
    if (websiteUrl.trim() && !isValidHttpUrl(websiteUrl.trim())) {
      next.websiteUrl = 'Please enter a valid URL starting with https:// or http://.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitResult(null);

    // Silent honeypot protection against automated bots
    if (honeypot.trim().length > 0) {
      return;
    }

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    // Rate-limit & duplicate accidental submission guard
    const signature = `${email.trim().toLowerCase()}|${opportunityType}|${message.trim().slice(0, 80)}`;
    try {
      const rawCooldown = window.localStorage.getItem(LAST_SUBMIT_KEY);
      if (rawCooldown) {
        const parsed = JSON.parse(rawCooldown) as { timestamp?: number; signature?: string };
        const elapsed = Date.now() - (parsed.timestamp ?? 0);
        if (elapsed < COOLDOWN_MS) {
          const remaining = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
          const isDuplicate = parsed.signature === signature;
          setSubmitResult({
            type: 'error',
            text: isDuplicate
              ? 'This enquiry was just submitted. Please wait before sending it again.'
              : `Please wait ${remaining} seconds before submitting another enquiry.`,
          });
          return;
        }
      }
    } catch {
      // Ignore storage access errors
    }

    if (!isSupabaseConfigured) {
      const subject = encodeURIComponent(
        `[${opportunityType}] ${opportunityTitle.trim() || 'Professional Opportunity'} — ${fullName.trim()}`
      );
      const bodyLines = [
        `Full Name: ${fullName.trim()}`,
        `Email: ${email.trim()}`,
        `Company / Organization: ${companyName.trim() || 'Not specified'}`,
        `Role / Opportunity: ${opportunityTitle.trim() || 'Not specified'}`,
        `Opportunity Type: ${opportunityType}`,
        `LinkedIn / Website: ${websiteUrl.trim() || 'Not specified'}`,
        '',
        'Message:',
        message.trim(),
      ];
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
      setSubmitResult({
        type: 'mailto',
        text: `Opened your default email client addressed to ${contact.email}.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitPortfolioEnquiry({
        full_name: fullName,
        email,
        company_name: companyName,
        opportunity_title: opportunityTitle,
        opportunity_type: opportunityType,
        website_url: websiteUrl,
        message,
      });

      try {
        window.localStorage.setItem(
          LAST_SUBMIT_KEY,
          JSON.stringify({ timestamp: Date.now(), signature })
        );
      } catch {
        // Ignore storage write errors
      }

      setFullName('');
      setEmail('');
      setCompanyName('');
      setOpportunityTitle('');
      setOpportunityType('Full-time Job');
      setWebsiteUrl('');
      setMessage('');
      setErrors({});
      setSubmitResult({
        type: 'success',
        text: 'Thank you! Your opportunity enquiry has been submitted and recorded securely.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not submit your enquiry.';
      setSubmitResult({
        type: 'error',
        text: `${msg} You can also reach out directly at ${contact.email}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-xl lg:py-section border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="flex flex-col gap-xs lg:gap-sm mb-lg lg:mb-2xl">
        <span className="font-label text-label-sm lg:text-label-md uppercase text-light-primary dark:text-dark-primary">
          06 — PROFESSIONAL OPPORTUNITIES &amp; CONTACT
        </span>
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Let&apos;s Connect
        </h2>
        <div className="w-12 lg:w-16 h-0.5 bg-light-primary dark:bg-dark-primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg lg:gap-2xl items-start">
        {/* Direct Contact Details */}
        <div className="lg:col-span-5 flex flex-col gap-lg">
          <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {contact.intro_text}
          </p>

          {contact.availability_note && (
            <div className="inline-flex items-center gap-sm self-start px-md py-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
              <Briefcase className="w-3.5 h-3.5 text-electric-teal" aria-hidden="true" />
              <span>{contact.availability_note}</span>
            </div>
          )}

          <div className="flex flex-col gap-md">
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              <Mail className="w-5 h-5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
              <span className="font-body text-body-md break-all">{contact.email}</span>
            </a>

            {contact.linkedin_url && (
              <a
                href={contact.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors"
              >
                <Linkedin className="w-5 h-5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="font-body text-body-md">LinkedIn Profile</span>
              </a>
            )}

            {contact.github_url && (
              <a
                href={contact.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors"
              >
                <Code2 className="w-5 h-5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="font-body text-body-md">GitHub Repositories</span>
              </a>
            )}

            {contact.location && (
              <div className="flex items-center gap-md">
                <MapPin className="w-5 h-5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {contact.location}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Professional Opportunities Enquiry Form */}
        {contact.form_enabled && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg grid grid-cols-1 sm:grid-cols-2 gap-md"
          >
            {/* Hidden Honeypot Anti-Spam Field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="enquiry-company-trap">Leave this field blank</label>
              <input
                id="enquiry-company-trap"
                name="company_website_trap"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="enquiry-full-name"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Full Name <span className="text-warm-amber">*</span>
              </label>
              <input
                id="enquiry-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Recruiter or Hiring Lead"
                aria-invalid={Boolean(errors.fullName)}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
              {errors.fullName && (
                <span className="font-body text-xs text-red-500">{errors.fullName}</span>
              )}
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="enquiry-email"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Email Address <span className="text-warm-amber">*</span>
              </label>
              <input
                id="enquiry-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                aria-invalid={Boolean(errors.email)}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
              {errors.email && (
                <span className="font-body text-xs text-red-500">{errors.email}</span>
              )}
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="enquiry-company"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Company / Organization Name
              </label>
              <input
                id="enquiry-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Organization or Team"
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="enquiry-role"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Job Role / Opportunity <span className="text-warm-amber">*</span>
              </label>
              <input
                id="enquiry-role"
                type="text"
                required
                value={opportunityTitle}
                onChange={(e) => setOpportunityTitle(e.target.value)}
                placeholder="e.g. Junior Data Scientist / Intern"
                aria-invalid={Boolean(errors.opportunityTitle)}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
              {errors.opportunityTitle && (
                <span className="font-body text-xs text-red-500">{errors.opportunityTitle}</span>
              )}
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="enquiry-type"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Opportunity Type <span className="text-warm-amber">*</span>
              </label>
              <select
                id="enquiry-type"
                value={opportunityType}
                onChange={(e) => setOpportunityType(e.target.value as OpportunityType)}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              >
                {OPPORTUNITY_TYPES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.opportunityType && (
                <span className="font-body text-xs text-red-500">{errors.opportunityType}</span>
              )}
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="enquiry-website"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                LinkedIn or Company Website URL
              </label>
              <input
                id="enquiry-website"
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://linkedin.com/in/... or https://company.com"
                aria-invalid={Boolean(errors.websiteUrl)}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
              {errors.websiteUrl && (
                <span className="font-body text-xs text-red-500">{errors.websiteUrl}</span>
              )}
            </div>

            <div className="sm:col-span-2 flex flex-col gap-xs">
              <label
                htmlFor="enquiry-message"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Message <span className="text-warm-amber">*</span>
              </label>
              <textarea
                id="enquiry-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share role details, project scope, timeline, or interview availability..."
                aria-invalid={Boolean(errors.message)}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
              {errors.message && (
                <span className="font-body text-xs text-red-500">{errors.message}</span>
              )}
            </div>

            {submitResult && (
              <div
                role="status"
                className={`sm:col-span-2 rounded-md border px-md py-sm flex items-start gap-sm font-body text-body-sm ${
                  submitResult.type === 'error'
                    ? 'border-red-500/40 bg-red-500/10 text-red-400'
                    : 'border-electric-teal/40 bg-electric-teal/10 text-light-primary dark:text-dark-primary'
                }`}
              >
                {submitResult.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                )}
                <span>{submitResult.text}</span>
              </div>
            )}

            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {isSupabaseConfigured
                  ? 'Submitted securely to Divya Dharshini V.'
                  : 'Composes email directly via mailto:'}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:-translate-y-0.5 transition-transform duration-state-change disabled:opacity-60"
              >
                <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
