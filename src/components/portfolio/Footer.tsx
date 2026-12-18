import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

interface FooterProps {
  fullName: string;
}

export function Footer({ fullName }: FooterProps) {
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant py-xl mt-2xl">
      <div className="max-w-7xl mx-auto px-md md:px-xl flex flex-col sm:flex-row items-center justify-between gap-md">
        <div className="flex items-center gap-md">
          <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-electric-teal to-soft-violet flex items-center justify-center">
            <span className="font-headline text-label-sm text-midnight-navy font-bold">
              {initials || 'DD'}
            </span>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {fullName} • M.Sc. Data Science
          </span>
        </div>

        <div className="flex items-center gap-lg">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Built with precision &amp; clarity
          </span>
          <Link
            to="/admin"
            className="inline-flex items-center gap-xs font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
