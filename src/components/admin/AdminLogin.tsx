import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Lock, LogIn } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { StatusBanner } from './AdminCommon';

interface AdminLoginProps {
  authError: string | null;
  onSignIn: (email: string, password: string) => Promise<void>;
}

export function AdminLogin({ authError, onSignIn }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !password) {
      setLocalError('Please enter both your authorized admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await onSignIn(email, password);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-dot-grid flex items-center justify-center p-md">
      <div className="w-full max-w-md rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-lg md:p-xl flex flex-col gap-lg">
        <div className="flex items-center justify-between gap-sm">
          <div className="flex items-center gap-sm">
            <div className="w-10 h-10 rounded-md bg-electric-teal flex items-center justify-center">
              <Lock className="w-5 h-5 text-midnight-navy" aria-hidden="true" />
            </div>
            <div>
              <span className="font-label text-label-sm uppercase text-light-primary dark:text-dark-primary">
                Admin Portal
              </span>
              <h1 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Portfolio CMS
              </h1>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-xs font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Public Site</span>
          </Link>
        </div>

        {!isSupabaseConfigured ? (
          <div className="rounded-lg border border-warm-amber/40 bg-warm-amber/10 p-md flex flex-col gap-sm">
            <div className="flex items-center gap-sm text-warm-amber font-headline text-title-md">
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Supabase Not Configured</span>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              To activate secure admin authentication, PostgreSQL persistence, and file uploads:
            </p>
            <ol className="list-decimal pl-lg font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-xs">
              <li>Create a Supabase project and run the SQL files in <code className="font-label">supabase/migrations/</code>.</li>
              <li>Create your admin user in Supabase Auth and add its UUID/email to <code className="font-label">public.admin_users</code>.</li>
              <li>Copy <code className="font-label">.env.example</code> to <code className="font-label">.env</code> with <code className="font-label">VITE_SUPABASE_URL</code> and <code className="font-label">VITE_SUPABASE_ANON_KEY</code>.</li>
            </ol>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sign in with your authorized administrator account. Public registration is disabled.
            </p>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="admin-email"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="divyadd23082004@gmail.com"
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label
                htmlFor="admin-password"
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
              />
            </div>

            {displayError && <StatusBanner status={{ type: 'error', message: displayError }} />}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-sm px-lg py-md rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:-translate-y-0.5 transition-transform duration-state-change disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'Verifying...' : 'Sign In to Admin'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
