import { useState, type FormEvent } from 'react';
import { CheckCircle2, Code2, Linkedin, Mail, MapPin, Send } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { submitContactMessage } from '../../services/portfolioService';
import type { ContactSettings } from '../../types/portfolio';

interface ContactSectionProps {
  contact: ContactSettings;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactSection({ contact }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    type: 'success' | 'mailto' | 'error';
    text: string;
  } | null>(null);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter at least 2 characters for your name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    return next;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitResult(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (!isSupabaseConfigured) {
      // Honest email-based fallback when Supabase backend is not yet connected
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
      const body = encodeURIComponent(
        `Name: ${name.trim()}\nEmail: ${email.trim()}\n\nMessage:\n${message.trim()}`
      );
      window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
      setSubmitResult({
        type: 'mailto',
        text: `Opened your default email client addressed to ${contact.email}.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        sender_name: name,
        sender_email: email,
        message,
      });
      setName('');
      setEmail('');
      setMessage('');
      setSubmitResult({
        type: 'success',
        text: 'Your message has been delivered and saved securely.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send message.';
      setSubmitResult({
        type: 'error',
        text: `${msg} You can also email directly at ${contact.email}.`,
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
          06 — CONTACT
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

        {/* Validated Contact Form */}
        {contact.form_enabled && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg grid grid-cols-1 sm:grid-cols-2 gap-md"
          >
            <div className="flex flex-col gap-xs">
              <label
                htmlFor="contact-name"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Recruiter or Hiring Lead"
                aria-invalid={Boolean(errors.name)}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
              {errors.name && (
                <span className="font-body text-xs text-red-500">{errors.name}</span>
              )}
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="contact-email"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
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

            <div className="sm:col-span-2 flex flex-col gap-xs">
              <label
                htmlFor="contact-message"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share role details or interview availability..."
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
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{submitResult.text}</span>
              </div>
            )}

            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {isSupabaseConfigured
                  ? 'Delivered securely to inbox'
                  : 'Composes email directly via mailto:'}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:-translate-y-0.5 transition-transform duration-state-change disabled:opacity-60"
              >
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
