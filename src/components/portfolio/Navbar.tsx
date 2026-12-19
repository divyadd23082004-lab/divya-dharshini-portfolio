import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Menu, Moon, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../../hooks/useTheme';

interface NavbarProps {
  fullName: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeSection: string;
  resumeUrl: string | null;
  resumeFilename: string | null;
  onResumeMissing: () => void;
}

const NAV_ITEMS = [
  { id: 'about', label: 'About', mobileLabel: '01 — About' },
  { id: 'skills', label: 'Skills', mobileLabel: '02 — Skills' },
  { id: 'projects', label: 'Projects', mobileLabel: '03 — Projects' },
  { id: 'education', label: 'Education', mobileLabel: '04 — Education' },
  { id: 'certifications', label: 'Credentials', mobileLabel: '05 — Certifications & Achievements' },
  { id: 'contact', label: 'Contact', mobileLabel: '06 — Contact' },
];

export function Navbar({
  fullName,
  theme,
  onToggleTheme,
  activeSection,
  resumeUrl,
  resumeFilename,
  onResumeMissing,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const handleResumeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!resumeUrl) {
      e.preventDefault();
      onResumeMissing();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-md bg-light-surface/85 dark:bg-dark-surface/85 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-md md:px-xl h-16 md:h-20 flex items-center justify-between gap-sm md:gap-lg">
          <a href="#top" className="flex items-center gap-sm md:gap-md shrink-0 group">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-md bg-electric-teal flex items-center justify-center transition-transform duration-state-change group-hover:scale-105">
              <span className="font-headline text-label-md md:text-label-lg text-midnight-navy font-bold">
                {initials || 'DD'}
              </span>
            </div>
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface truncate max-w-[180px] sm:max-w-none">
              {fullName}
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-lg">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={
                    isActive
                      ? 'font-body text-body-sm text-light-primary dark:text-dark-primary border-b-2 border-light-primary dark:border-dark-primary pb-xs transition-colors duration-state-change'
                      : 'font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface pb-xs transition-colors duration-state-change'
                  }
                >
                  {item.label}
                </a>
              );
            })}
            <Link
              to="/admin"
              className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface pb-xs transition-colors duration-state-change"
            >
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-sm md:gap-md shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change hover:border-electric-teal"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 md:w-5 md:h-5" /> : <Moon className="w-4 h-4 md:w-5 md:h-5" />}
            </button>

            <a
              href={resumeUrl ?? '#contact'}
              target={resumeUrl ? '_blank' : undefined}
              rel={resumeUrl ? 'noopener noreferrer' : undefined}
              download={resumeUrl ? resumeFilename || 'Divya_Dharshini_V_Resume.pdf' : undefined}
              onClick={handleResumeClick}
              className="hidden sm:inline-flex items-center justify-center gap-sm px-md md:px-lg py-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg transition-transform duration-state-change hover:-translate-y-0.5"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Resume</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Navigation Overlay */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 bg-light-surface dark:bg-dark-surface flex flex-col justify-between p-lg overflow-y-auto"
        >
          <div className="flex items-center justify-between">
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Navigation
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="w-10 h-10 rounded-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav className="flex flex-col gap-md my-xl">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors"
              >
                {item.mobileLabel}
              </a>
            ))}
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              07 — Admin
            </Link>
          </nav>

          <div className="flex flex-col gap-sm">
            <a
              href={resumeUrl ?? '#contact'}
              target={resumeUrl ? '_blank' : undefined}
              rel={resumeUrl ? 'noopener noreferrer' : undefined}
              download={resumeUrl ? resumeFilename || 'Divya_Dharshini_V_Resume.pdf' : undefined}
              onClick={(e) => {
                setMobileMenuOpen(false);
                handleResumeClick(e);
              }}
              className="w-full py-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-center font-body text-label-lg"
            >
              Download Resume
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-md rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-center font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
            >
              Contact Me
            </a>
          </div>
        </div>
      )}
    </>
  );
}
