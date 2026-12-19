import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AboutSection } from '../components/portfolio/AboutSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { CredentialsSection } from '../components/portfolio/CredentialsSection';
import { EducationSection } from '../components/portfolio/EducationSection';
import { Footer } from '../components/portfolio/Footer';
import { HeroSection } from '../components/portfolio/HeroSection';
import { Navbar } from '../components/portfolio/Navbar';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio';
import type { ThemeMode } from '../hooks/useTheme';
import { trackPortfolioVisit } from '../services/analyticsService';
import { fetchPublicPortfolio } from '../services/portfolioService';
import type { PortfolioData } from '../types/portfolio';

interface PortfolioPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const SECTION_IDS = ['about', 'skills', 'projects', 'education', 'certifications', 'contact'];

export function PortfolioPage({ theme, onToggleTheme }: PortfolioPageProps) {
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO_DATA);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('about');
  const [resumeNoticeOpen, setResumeNoticeOpen] = useState(false);

  useEffect(() => {
    void trackPortfolioVisit(window.location.pathname || '/');
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicPortfolio()
      .then((result) => {
        if (active) {
          setPortfolio(result.data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id);
      if (!element) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );
      observer.observe(element);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, [loading]);

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-dot-grid">
      {/* Ambient Top Gradient Glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 opacity-25 dark:opacity-30" aria-hidden="true">
        <div className="mx-auto max-w-5xl h-full bg-gradient-to-br from-electric-teal/25 via-soft-violet/15 to-transparent blur-3xl rounded-full" />
      </div>

      <Navbar
        fullName={portfolio.profile.full_name}
        theme={theme}
        onToggleTheme={onToggleTheme}
        activeSection={activeSection}
        resumeUrl={portfolio.profile.resume_url}
        resumeFilename={portfolio.profile.resume_filename}
        onResumeMissing={() => setResumeNoticeOpen(true)}
      />

      <main id="top" className="max-w-7xl mx-auto px-md md:px-xl">
        <HeroSection
          profile={portfolio.profile}
          onResumeMissing={() => setResumeNoticeOpen(true)}
        />

        <AboutSection
          about={portfolio.about}
          fullName={portfolio.profile.full_name}
          fallbackPhotoUrl={portfolio.profile.profile_image_url}
        />

        <SkillsSection skills={portfolio.skills} />

        <ProjectsSection projects={portfolio.projects} />

        <EducationSection education={portfolio.education} />

        <CredentialsSection
          certifications={portfolio.certifications}
          achievements={portfolio.achievements}
        />

        <ContactSection contact={portfolio.contact} />
      </main>

      <Footer fullName={portfolio.profile.full_name} />

      {/* Honest Resume Notice Modal when PDF has not been uploaded yet */}
      {resumeNoticeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-notice-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-md bg-midnight-navy/75 backdrop-blur-sm"
          onClick={() => setResumeNoticeOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-lg flex flex-col gap-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-md">
              <h3
                id="resume-notice-title"
                className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Resume PDF Not Uploaded Yet
              </h3>
              <button
                type="button"
                onClick={() => setResumeNoticeOpen(false)}
                aria-label="Close resume notice"
                className="w-8 h-8 rounded-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No resume PDF is attached yet. You can upload the latest PDF resume anytime in the{' '}
              <span className="font-label text-light-primary dark:text-dark-primary">/admin</span>{' '}
              dashboard, or contact directly via email.
            </p>
            <div className="flex justify-end gap-sm">
              <button
                type="button"
                onClick={() => setResumeNoticeOpen(false)}
                className="px-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
              >
                Close
              </button>
              <a
                href={`mailto:${portfolio.contact.email}?subject=${encodeURIComponent('Resume Request')}`}
                className="px-md py-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
              >
                Request via Email
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
