import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Briefcase,
  Code2,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Moon,
  RefreshCw,
  Sun,
  Trophy,
  User,
  UserCircle2,
} from 'lucide-react';
import { AdminLogin } from '../components/admin/AdminLogin';
import {
  AchievementsManager,
  CertificationsManager,
  EducationManager,
  ProjectsManager,
  SkillsManager,
} from '../components/admin/CollectionEditors';
import { EnquiriesManager } from '../components/admin/EnquiriesManager';
import { VisitorAnalyticsManager } from '../components/admin/VisitorAnalyticsManager';
import {
  AboutEditor,
  ContactEditor,
  ProfileEditor,
  ResumeEditor,
} from '../components/admin/SingletonEditors';
import { useAdminAuth } from '../hooks/useAuth';
import type { ThemeMode } from '../hooks/useTheme';
import { fetchAdminPortfolio } from '../services/portfolioService';
import type {
  ContactMessage,
  PortfolioData,
  PortfolioEnquiry,
  PortfolioVisit,
} from '../types/portfolio';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'analytics'
  | 'profile'
  | 'about'
  | 'skills'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'achievements'
  | 'resume'
  | 'contact';

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Professional Enquiries', icon: Briefcase },
  { id: 'analytics', label: 'Visitor Analytics', icon: BarChart3 },
  { id: 'profile', label: 'Home & Profile', icon: UserCircle2 },
  { id: 'about', label: 'About Me', icon: User },
  { id: 'skills', label: 'Technical Skills', icon: Code2 },
  { id: 'projects', label: 'Featured Projects', icon: FolderKanban },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'resume', label: 'Resume PDF', icon: FileText },
  { id: 'contact', label: 'Contact & Inbox', icon: Mail },
];

export function AdminPage({
  theme,
  onToggleTheme,
}: {
  theme: ThemeMode;
  onToggleTheme: () => void;
}) {
  const { loading, user, isAuthorizedAdmin, authError, signIn, signOut } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [enquiries, setEnquiries] = useState<PortfolioEnquiry[]>([]);
  const [visits, setVisits] = useState<PortfolioVisit[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const loadAdminData = async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const res = await fetchAdminPortfolio();
      setPortfolio(res.portfolio);
      setMessages(res.messages);
      setEnquiries(res.enquiries);
      setVisits(res.visits);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load portfolio data.');
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAdminData();
    }
  }, [isAuthorizedAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dot-grid flex items-center justify-center p-lg">
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container px-xl py-lg font-label text-label-md">
          Validating administrator session...
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return <AdminLogin authError={authError} onSignIn={signIn} />;
  }

  const unreadCount = messages.filter((m) => !m.is_read).length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;

  return (
    <div className="min-h-screen bg-dot-grid flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-light-surface/90 dark:bg-dark-surface/90 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-md md:px-xl h-16 flex items-center justify-between gap-md">
          <div className="flex items-center gap-sm">
            <div className="w-9 h-9 rounded-md bg-electric-teal flex items-center justify-center">
              <span className="font-headline text-label-md text-midnight-navy font-bold">DD</span>
            </div>
            <div>
              <span className="font-headline text-title-md block leading-none">
                Admin Dashboard
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {user?.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => void loadAdminData()}
              aria-label="Refresh admin data"
              className="inline-flex items-center gap-xs px-sm py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm hover:border-electric-teal"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-xs px-sm py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm hover:border-electric-teal"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Public Site</span>
            </Link>

            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-md md:px-xl py-lg grid grid-cols-1 lg:grid-cols-12 gap-lg flex-1">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-sm flex lg:flex-col gap-xs overflow-x-auto"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 flex items-center justify-between gap-sm px-md py-sm rounded-md font-body text-body-sm transition-colors ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-semibold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'
                  }`}
                >
                  <span className="inline-flex items-center gap-sm">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'enquiries' && newEnquiriesCount > 0 && (
                    <span className="px-xs rounded-full bg-warm-amber text-midnight-navy font-label text-xs font-bold">
                      {newEnquiriesCount}
                    </span>
                  )}
                  {tab.id === 'contact' && unreadCount > 0 && (
                    <span className="px-xs rounded-full bg-warm-amber text-midnight-navy font-label text-xs font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md md:p-xl">
          {dataError && (
            <div className="mb-lg rounded-md border border-red-500/40 bg-red-500/10 p-md font-body text-body-sm text-red-400">
              {dataError}
            </div>
          )}

          {dataLoading && !portfolio ? (
            <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading portfolio records...
            </p>
          ) : (
            portfolio && (
              <>
                {activeTab === 'overview' && (
                  <div className="flex flex-col gap-lg">
                    <div>
                      <span className="font-label text-label-sm uppercase text-light-primary dark:text-dark-primary">
                        CMS Overview
                      </span>
                      <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                        Welcome, {portfolio.profile.full_name}
                      </h1>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Every change saved here persists to Supabase PostgreSQL &amp; Storage and appears immediately on your public portfolio.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-md">
                      {[
                        {
                          label: 'New Enquiries',
                          value: newEnquiriesCount,
                          tab: 'enquiries' as AdminTab,
                        },
                        {
                          label: 'Total Enquiries',
                          value: enquiries.length,
                          tab: 'enquiries' as AdminTab,
                        },
                        {
                          label: 'Portfolio Visits',
                          value: visits.length,
                          tab: 'analytics' as AdminTab,
                        },
                        { label: 'Skills', value: portfolio.skills.length, tab: 'skills' as AdminTab },
                        { label: 'Projects', value: portfolio.projects.length, tab: 'projects' as AdminTab },
                        { label: 'Education', value: portfolio.education.length, tab: 'education' as AdminTab },
                        {
                          label: 'Certifications',
                          value: portfolio.certifications.length,
                          tab: 'certifications' as AdminTab,
                        },
                        {
                          label: 'Achievements',
                          value: portfolio.achievements.length,
                          tab: 'achievements' as AdminTab,
                        },
                        { label: 'Unread Messages', value: unreadCount, tab: 'contact' as AdminTab },
                      ].map((card) => (
                        <button
                          key={card.label}
                          type="button"
                          onClick={() => setActiveTab(card.tab)}
                          className="text-left rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md hover:border-electric-teal transition-colors"
                        >
                          <span className="font-headline text-headline-md text-light-tertiary dark:text-dark-tertiary tabular-nums block">
                            {card.value}
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {card.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'enquiries' && (
                  <EnquiriesManager items={enquiries} onChange={setEnquiries} />
                )}

                {activeTab === 'analytics' && (
                  <VisitorAnalyticsManager visits={visits} onChange={setVisits} />
                )}

                {activeTab === 'profile' && (
                  <ProfileEditor
                    initial={portfolio.profile}
                    onSaved={(next) => setPortfolio({ ...portfolio, profile: next })}
                  />
                )}

                {activeTab === 'about' && (
                  <AboutEditor
                    initial={portfolio.about}
                    profileId={portfolio.profile.id}
                    onSaved={(next) => setPortfolio({ ...portfolio, about: next })}
                  />
                )}

                {activeTab === 'skills' && (
                  <SkillsManager
                    items={portfolio.skills}
                    onChange={(next) => setPortfolio({ ...portfolio, skills: next })}
                  />
                )}

                {activeTab === 'projects' && (
                  <ProjectsManager
                    items={portfolio.projects}
                    onChange={(next) => setPortfolio({ ...portfolio, projects: next })}
                  />
                )}

                {activeTab === 'education' && (
                  <EducationManager
                    items={portfolio.education}
                    onChange={(next) => setPortfolio({ ...portfolio, education: next })}
                  />
                )}

                {activeTab === 'certifications' && (
                  <CertificationsManager
                    items={portfolio.certifications}
                    onChange={(next) => setPortfolio({ ...portfolio, certifications: next })}
                  />
                )}

                {activeTab === 'achievements' && (
                  <AchievementsManager
                    items={portfolio.achievements}
                    onChange={(next) => setPortfolio({ ...portfolio, achievements: next })}
                  />
                )}

                {activeTab === 'resume' && (
                  <ResumeEditor
                    profile={portfolio.profile}
                    onSaved={(next) => setPortfolio({ ...portfolio, profile: next })}
                  />
                )}

                {activeTab === 'contact' && (
                  <ContactEditor
                    initial={portfolio.contact}
                    messages={messages}
                    onSaved={(next) => setPortfolio({ ...portfolio, contact: next })}
                    onMessagesChange={setMessages}
                  />
                )}
              </>
            )
          )}
        </main>
      </div>
    </div>
  );
}
