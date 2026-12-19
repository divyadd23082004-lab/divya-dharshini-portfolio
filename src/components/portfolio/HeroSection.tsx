import { ArrowDown, BadgeCheck, Code2, Download, Linkedin, Mail } from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';

interface HeroSectionProps {
  profile: ProfileData;
  onResumeMissing: () => void;
}

export function HeroSection({ profile, onResumeMissing }: HeroSectionProps) {
  const portraitSrc = profile.profile_image_url || '/images/profile-photo.png';

  const handleResumeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!profile.resume_url) {
      e.preventDefault();
      onResumeMissing();
    }
  };

  const stats = [
    { value: profile.stat_1_value, label: profile.stat_1_label },
    { value: profile.stat_2_value, label: profile.stat_2_label },
    { value: profile.stat_3_value, label: profile.stat_3_label },
  ].filter((item) => item.value && item.label);

  return (
    <section className="pt-lg pb-xl lg:py-3xl grid grid-cols-1 lg:grid-cols-12 gap-xl lg:gap-2xl items-center animate-surface-enter">
      {/* Mobile-first Portrait Column (appears above copy on mobile, right column on desktop) */}
      <div className="order-1 lg:order-2 lg:col-span-5 relative flex flex-col items-center justify-center lg:py-lg xl:pb-12">
        {/* Faint Neural-Network Node Lines SVG (desktop) */}
        <svg
          className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full opacity-20 dark:opacity-25"
          viewBox="0 0 420 480"
          fill="none"
          aria-hidden="true"
        >
          <line x1="40" y1="80" x2="180" y2="140" stroke="#2DD4BF" strokeWidth="1" />
          <line x1="180" y1="140" x2="360" y2="90" stroke="#8B5CF6" strokeWidth="1" />
          <line x1="60" y1="360" x2="210" y2="300" stroke="#2DD4BF" strokeWidth="1" />
          <line x1="210" y1="300" x2="380" y2="390" stroke="#8B5CF6" strokeWidth="1" />
          <circle cx="40" cy="80" r="4" fill="#2DD4BF" />
          <circle cx="360" cy="90" r="4" fill="#8B5CF6" />
          <circle cx="60" cy="360" r="4" fill="#2DD4BF" />
          <circle cx="380" cy="390" r="4" fill="#8B5CF6" />
        </svg>

        {/* Portrait & Non-Overlapping Floating Cards Composition */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Teal-Violet Gradient Ring Portrait Frame */}
          <div className="relative w-48 sm:w-56 lg:w-80 rounded-xl p-1 bg-gradient-to-br from-electric-teal via-soft-violet to-electric-teal/40 shadow-lg shadow-electric-teal/5">
            <div className="rounded-xl overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
              <img
                src={portraitSrc}
                alt={`${profile.full_name} — ${profile.headline}`}
                className="w-full h-56 sm:h-64 lg:h-96 object-cover object-top"
              />
            </div>

            {/* Desktop (xl+) Floating Card 1: VIT Chennai — anchored outside left-lower edge, completely clear of face */}
            <div className="hidden xl:flex absolute right-[calc(100%-0.75rem)] bottom-8 z-20 backdrop-blur-md bg-light-surface-container/95 dark:bg-dark-surface-container/95 border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-md flex-col gap-xs shadow-lg shadow-midnight-navy/15 whitespace-nowrap">
              <div className="flex items-center justify-between gap-md">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  VIT CHENNAI
                </span>
                <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
                  2025–2027
                </span>
              </div>
              <svg width="120" height="36" viewBox="0 0 120 36" fill="none" aria-hidden="true">
                <polyline
                  points="2,30 24,24 48,26 72,14 96,16 118,4"
                  stroke="#2DD4BF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="118" cy="4" r="3" fill="#F5B544" />
              </svg>
            </div>

            {/* Desktop (xl+) Floating Card 2: Verified CGPA Pill — anchored outside outer right edge, away from face */}
            {profile.stat_1_value && (
              <div className="hidden xl:flex absolute left-[calc(100%-1.25rem)] top-8 z-20 backdrop-blur-md bg-light-surface-container/95 dark:bg-dark-surface-container/95 border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-md py-xs items-center gap-xs shadow-lg shadow-midnight-navy/15 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-warm-amber shrink-0" aria-hidden="true" />
                <span className="font-label text-label-md text-light-tertiary dark:text-dark-tertiary tabular-nums">
                  {profile.stat_1_value}
                </span>
              </div>
            )}

            {/* Desktop (xl+) Floating Card 3: Verified ML Accuracy — anchored below the portrait frame */}
            {profile.stat_2_value && (
              <div className="hidden xl:flex absolute right-4 -bottom-6 z-20 backdrop-blur-md bg-light-surface-container/95 dark:bg-dark-surface-container/95 border border-light-outline-variant dark:border-dark-outline-variant rounded-lg px-md py-sm items-center gap-sm shadow-lg shadow-midnight-navy/15 whitespace-nowrap">
                <BadgeCheck className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {profile.stat_2_value} ML Acc
                </span>
              </div>
            )}
          </div>

          {/* Mobile, Tablet & Compact Desktop (< xl) Non-Overlapping Info Cards Row below portrait */}
          <div className="xl:hidden mt-md w-full max-w-sm flex flex-wrap items-center justify-center gap-sm">
            <div className="backdrop-blur-md bg-light-surface-container/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-md py-xs flex items-center gap-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                VIT CHENNAI
              </span>
              <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
                2025–2027
              </span>
            </div>

            {profile.stat_1_value && (
              <div className="backdrop-blur-md bg-light-surface-container/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-md py-xs flex items-center gap-xs">
                <span className="w-2 h-2 rounded-full bg-warm-amber shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-light-tertiary dark:text-dark-tertiary tabular-nums">
                  {profile.stat_1_value}
                </span>
              </div>
            )}

            {profile.stat_2_value && (
              <div className="backdrop-blur-md bg-light-surface-container/90 dark:bg-dark-surface-container/90 border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-md py-xs flex items-center gap-xs">
                <BadgeCheck className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {profile.stat_2_value} ML Acc
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Left Copy Column */}
      <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left gap-lg">
        {/* Availability Badge */}
        <span
          role="status"
          className="inline-flex items-center gap-sm px-md py-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-sm"
        >
          <span className="w-2 h-2 rounded-full bg-electric-teal animate-pulse" aria-hidden="true" />
          <span>{profile.availability_text}</span>
        </span>

        <div className="flex flex-col gap-xs lg:gap-sm">
          <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
            Hello, I&apos;m
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            {profile.full_name}
          </h1>
          <p className="font-headline text-title-md lg:text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {profile.headline}
          </p>
        </div>

        <p className="font-body text-body-sm lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
          {profile.intro}
        </p>

        {/* Primary & Secondary CTAs */}
        <div className="w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-sm md:gap-md">
          <a
            href="#projects"
            className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg transition-transform duration-state-change hover:-translate-y-0.5"
          >
            <span>View Projects</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href="#contact"
            className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg transition-colors duration-state-change hover:border-electric-teal"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Contact Me</span>
          </a>

          <a
            href={profile.resume_url ?? '#contact'}
            target={profile.resume_url ? '_blank' : undefined}
            rel={profile.resume_url ? 'noopener noreferrer' : undefined}
            download={
              profile.resume_url ? profile.resume_filename || 'Divya_Dharshini_V_Resume.pdf' : undefined
            }
            onClick={handleResumeClick}
            className="inline-flex items-center justify-center gap-sm px-lg py-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg transition-colors duration-state-change hover:border-electric-teal"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Resume</span>
          </a>
        </div>

        {/* Social Links Row */}
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-sm md:gap-md pt-xs">
          {profile.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex items-center gap-xs px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-electric-teal transition-colors duration-state-change"
            >
              <Linkedin className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-sm">LinkedIn</span>
            </a>
          )}
          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repositories"
              className="inline-flex items-center gap-xs px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-electric-teal transition-colors duration-state-change"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-sm">GitHub</span>
            </a>
          )}
          <a
            href={`mailto:${profile.email}`}
            aria-label="Send email"
            className="inline-flex items-center gap-xs px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-electric-teal transition-colors duration-state-change"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-sm">Email</span>
          </a>
        </div>

        {/* Slim Highlight Stats Row */}
        {stats.length > 0 && (
          <div className="w-full pt-md border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-3 gap-sm lg:gap-lg">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-xs">
                <span className="font-headline text-title-lg lg:text-headline-md text-light-tertiary dark:text-dark-tertiary tabular-nums">
                  {stat.value}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
