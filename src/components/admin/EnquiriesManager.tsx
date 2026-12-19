import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Eye,
  Mail,
  Reply,
  Save,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  deletePortfolioEnquiry,
  updatePortfolioEnquiry,
} from '../../services/portfolioService';
import type {
  EnquiryStatus,
  OpportunityType,
  PortfolioEnquiry,
} from '../../types/portfolio';
import { StatusBanner } from './AdminCommon';

interface EnquiriesManagerProps {
  items: PortfolioEnquiry[];
  onChange: (next: PortfolioEnquiry[]) => void;
}

const STATUS_OPTIONS: EnquiryStatus[] = [
  'New',
  'Reviewed',
  'Interested',
  'Replied',
  'Closed',
];

const TYPE_OPTIONS: OpportunityType[] = [
  'Full-time Job',
  'Internship',
  'Freelance',
  'Collaboration',
  'Other',
];

function statusBadgeClass(status: EnquiryStatus): string {
  switch (status) {
    case 'New':
      return 'bg-warm-amber/20 text-warm-amber border-warm-amber/40';
    case 'Reviewed':
      return 'bg-soft-violet/20 text-soft-violet border-soft-violet/40';
    case 'Interested':
      return 'bg-electric-teal/15 text-electric-teal border-electric-teal/40';
    case 'Replied':
      return 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-electric-teal/40';
    case 'Closed':
      return 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant';
  }
}

export function EnquiriesManager({ items, onChange }: EnquiriesManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | OpportunityType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);

  const [notesDraft, setNotesDraft] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Reply workflow state
  const [replyOpen, setReplyOpen] = useState(false);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  const sortedItems = useMemo(
    () =>
      [...items].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedItems.filter((item) => {
      if (typeFilter !== 'All' && item.opportunity_type !== typeFilter) return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.full_name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.company_name ?? '').toLowerCase().includes(q) ||
        (item.opportunity_title ?? '').toLowerCase().includes(q)
      );
    });
  }, [sortedItems, searchQuery, typeFilter, statusFilter]);

  const selected = useMemo(
    () => items.find((item) => item.id === selectedId) ?? filteredItems[0] ?? null,
    [items, selectedId, filteredItems]
  );

  useEffect(() => {
    if (selected) {
      setNotesDraft(selected.admin_notes ?? '');
      setReplyOpen(false);
      setPreviewMode(false);
    }
  }, [selected?.id]);

  // Dashboard metrics
  const counts = useMemo(() => {
    return {
      total: items.length,
      newCount: items.filter((i) => i.status === 'New').length,
      reviewedCount: items.filter((i) => i.status === 'Reviewed').length,
      repliedCount: items.filter((i) => i.status === 'Replied').length,
    };
  }, [items]);

  const handleStatusChange = async (enquiry: PortfolioEnquiry, nextStatus: EnquiryStatus) => {
    setSavingMeta(true);
    setStatusBanner(null);
    try {
      const updated = await updatePortfolioEnquiry(enquiry.id, { status: nextStatus });
      onChange(items.map((x) => (x.id === updated.id ? updated : x)));
      setStatusBanner({
        type: 'success',
        message: `Enquiry status updated to "${nextStatus}".`,
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update status.',
      });
    } finally {
      setSavingMeta(false);
    }
  };

  const handleSaveNotes = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSavingMeta(true);
    setStatusBanner(null);
    try {
      const updated = await updatePortfolioEnquiry(selected.id, {
        admin_notes: notesDraft.trim() || null,
      });
      onChange(items.map((x) => (x.id === updated.id ? updated : x)));
      setStatusBanner({ type: 'success', message: 'Internal admin notes saved.' });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save notes.',
      });
    } finally {
      setSavingMeta(false);
    }
  };

  const handleDelete = async (enquiry: PortfolioEnquiry) => {
    if (
      !window.confirm(
        `Delete enquiry from "${enquiry.full_name}" (${enquiry.email})? This action cannot be undone.`
      )
    ) {
      return;
    }
    setStatusBanner(null);
    try {
      await deletePortfolioEnquiry(enquiry.id);
      const remaining = items.filter((x) => x.id !== enquiry.id);
      onChange(remaining);
      if (selectedId === enquiry.id) {
        setSelectedId(remaining[0]?.id ?? null);
      }
      setStatusBanner({
        type: 'success',
        message: `Deleted enquiry from ${enquiry.full_name}.`,
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to delete enquiry.',
      });
    }
  };

  const openReplyComposer = (enquiry: PortfolioEnquiry) => {
    const rolePart = enquiry.opportunity_title?.trim() || enquiry.opportunity_type;
    setReplySubject(
      enquiry.reply_subject || `Re: ${rolePart} Opportunity — Divya Dharshini V.`
    );
    setReplyBody(
      enquiry.admin_reply ||
        `Thank you for reaching out regarding the ${rolePart} opportunity${
          enquiry.company_name ? ` at ${enquiry.company_name}` : ''
        }.\n\nI would be glad to connect and discuss this further. Please let me know a convenient time for a conversation.\n\nBest regards,\nDivya Dharshini V.`
    );
    setPreviewMode(false);
    setReplyOpen(true);
    setStatusBanner(null);
  };

  const handlePreviewReply = (e: FormEvent) => {
    e.preventDefault();
    setStatusBanner(null);
    if (!replySubject.trim() || replyBody.trim().length < 2) {
      setStatusBanner({
        type: 'error',
        message: 'Reply subject and message body are required before previewing.',
      });
      return;
    }
    setPreviewMode(true);
  };

  const handleOpenEmailClient = () => {
    if (!selected) return;
    const mailtoUrl = `mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(
      replySubject.trim()
    )}&body=${encodeURIComponent(replyBody.trim())}`;
    window.location.href = mailtoUrl;
  };

  const handleSaveReplyRecord = async () => {
    if (!selected) return;
    setSendingReply(true);
    setStatusBanner(null);
    try {
      const updated = await updatePortfolioEnquiry(selected.id, {
        admin_reply: replyBody.trim(),
        reply_subject: replySubject.trim(),
        replied_at: new Date().toISOString(),
        status: 'Replied',
      });
      onChange(items.map((x) => (x.id === updated.id ? updated : x)));
      setReplyOpen(false);
      setPreviewMode(false);
      setStatusBanner({
        type: 'success',
        message: `Reply record saved in Supabase and enquiry marked as Replied.`,
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to save reply record.',
      });
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      {/* Header */}
      <div className="flex flex-col gap-xs">
        <span className="font-label text-label-sm uppercase text-light-primary dark:text-dark-primary">
          Opportunity Management
        </span>
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Professional Enquiries
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Review, qualify, track status, record internal notes, and draft manual email replies for incoming career &amp; collaboration enquiries.
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums block">
            {counts.total}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Enquiries
          </span>
        </div>
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <span className="font-headline text-headline-md text-warm-amber tabular-nums block">
            {counts.newCount}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            New
          </span>
        </div>
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <span className="font-headline text-headline-md text-soft-violet tabular-nums block">
            {counts.reviewedCount}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Reviewed
          </span>
        </div>
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md">
          <span className="font-headline text-headline-md text-electric-teal tabular-nums block">
            {counts.repliedCount}
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Replied
          </span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-sm">
        <div className="md:col-span-6 relative">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search enquiries by name, email, company, or job role"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, company, or job role..."
            className="w-full pl-9 pr-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm focus:border-electric-teal focus:ring-0"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by opportunity type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | OpportunityType)}
            className="w-full px-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm focus:border-electric-teal focus:ring-0"
          >
            <option value="All">All Opportunity Types</option>
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by enquiry status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | EnquiryStatus)}
            className="w-full px-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm focus:border-electric-teal focus:ring-0"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <StatusBanner status={statusBanner} />

      {/* Master-Detail View */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-xl text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {items.length === 0
              ? 'No professional enquiries have been submitted yet.'
              : 'No enquiries match your current search or filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
          {/* Enquiry List (Left 5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-sm max-h-[680px] overflow-y-auto pr-xs">
            {filteredItems.map((item) => {
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setStatusBanner(null);
                  }}
                  className={`text-left rounded-xl border p-md flex flex-col gap-xs transition-colors ${
                    isSelected
                      ? 'border-electric-teal bg-light-surface-container-high dark:bg-dark-surface-container-high'
                      : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-electric-teal/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-sm">
                    <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {item.full_name}
                    </span>
                    <span
                      className={`px-sm py-0.5 rounded-full border font-label text-xs shrink-0 ${statusBadgeClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary truncate">
                    {item.opportunity_title || item.opportunity_type}
                    {item.company_name ? ` • ${item.company_name}` : ''}
                  </span>

                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                    {item.message}
                  </p>

                  <div className="flex items-center justify-between gap-sm pt-xs font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>{item.opportunity_type}</span>
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Enquiry Details (Right 7 cols) */}
          {selected && (
            <div className="lg:col-span-7 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md md:p-lg flex flex-col gap-lg">
              {/* Top Header */}
              <div className="flex flex-wrap items-start justify-between gap-md pb-md border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-col gap-xs">
                  <div className="flex flex-wrap items-center gap-sm">
                    <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                      {selected.full_name}
                    </h3>
                    <span
                      className={`px-sm py-0.5 rounded-full border font-label text-label-sm ${statusBadgeClass(
                        selected.status
                      )}`}
                    >
                      {selected.status}
                    </span>
                  </div>
                  <a
                    href={`mailto:${selected.email}`}
                    className="inline-flex items-center gap-xs font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{selected.email}</span>
                  </a>
                </div>

                <div className="flex items-center gap-sm">
                  <button
                    type="button"
                    onClick={() => openReplyComposer(selected)}
                    className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-90"
                  >
                    <Reply className="w-4 h-4" aria-hidden="true" />
                    <span>Reply</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected)}
                    aria-label="Delete enquiry"
                    className="inline-flex items-center gap-xs px-sm py-xs rounded-md border border-red-500/40 text-red-400 hover:bg-red-500/10 font-label text-label-sm"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Structured Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <div className="flex items-start gap-sm">
                  <Briefcase
                    className="w-4 h-4 mt-1 shrink-0 text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Opportunity
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                      {selected.opportunity_type}
                      {selected.opportunity_title ? ` — ${selected.opportunity_title}` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-sm">
                  <Building2
                    className="w-4 h-4 mt-1 shrink-0 text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Company / Organization
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                      {selected.company_name || 'Not specified'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-sm">
                  <CalendarClock
                    className="w-4 h-4 mt-1 shrink-0 text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Submitted On
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {new Date(selected.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-sm">
                  <ExternalLink
                    className="w-4 h-4 mt-1 shrink-0 text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="font-label text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      LinkedIn / Website
                    </span>
                    {selected.website_url ? (
                      <a
                        href={selected.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body text-body-sm text-light-primary dark:text-dark-primary hover:underline break-all"
                      >
                        {selected.website_url}
                      </a>
                    ) : (
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Not provided
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Enquiry Message */}
              <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-md flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Enquiry Message
                </span>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap">
                  {selected.message}
                </p>
              </div>

              {/* Status Controls */}
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="enquiry-status-select"
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Update Enquiry Status
                </label>
                <div className="flex flex-wrap gap-xs">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = selected.status === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={savingMeta}
                        onClick={() => handleStatusChange(selected, opt)}
                        className={`px-md py-xs rounded-full border font-label text-label-sm transition-colors ${
                          active
                            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent font-semibold'
                            : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-electric-teal'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Internal Admin Notes */}
              <form onSubmit={handleSaveNotes} className="flex flex-col gap-sm">
                <label
                  htmlFor="enquiry-admin-notes"
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Internal Admin Notes (Private)
                </label>
                <textarea
                  id="enquiry-admin-notes"
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Record interview schedule, follow-up reminders, or internal screening notes..."
                  className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingMeta}
                    className="inline-flex items-center gap-xs px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm hover:border-electric-teal disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{savingMeta ? 'Saving...' : 'Save Notes'}</span>
                  </button>
                </div>
              </form>

              {/* Previously Sent Reply History */}
              {selected.admin_reply && (
                <div className="rounded-lg border border-electric-teal/40 bg-electric-teal/5 p-md flex flex-col gap-xs">
                  <div className="flex flex-wrap items-center justify-between gap-sm">
                    <span className="inline-flex items-center gap-xs font-label text-label-sm text-light-primary dark:text-dark-primary">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Sent Reply</span>
                    </span>
                    {selected.replied_at && (
                      <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {new Date(selected.replied_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {selected.reply_subject && (
                    <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Subject: {selected.reply_subject}
                    </span>
                  )}
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-pre-wrap">
                    {selected.admin_reply}
                  </p>
                </div>
              )}

              {/* Reply Composer & Confirmation Preview */}
              {replyOpen && (
                <div className="rounded-xl border border-electric-teal/60 bg-light-surface dark:bg-dark-surface p-md flex flex-col gap-md">
                  <div className="flex items-center justify-between gap-sm pb-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <h4 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {previewMode ? 'Preview Manual Email Reply' : 'Draft Manual Email Reply'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyOpen(false);
                        setPreviewMode(false);
                      }}
                      aria-label="Close reply composer"
                      className="p-xs rounded border border-light-outline-variant dark:border-dark-outline-variant"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {!previewMode ? (
                    <form onSubmit={handlePreviewReply} className="flex flex-col gap-md">
                      <div className="flex flex-col gap-xs">
                        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Recipient Email
                        </span>
                        <div className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-md py-sm font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                          {selected.full_name} &lt;{selected.email}&gt;
                        </div>
                      </div>

                      <div className="flex flex-col gap-xs">
                        <label
                          htmlFor="reply-subject-input"
                          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          Reply Subject <span className="text-warm-amber">*</span>
                        </label>
                        <input
                          id="reply-subject-input"
                          type="text"
                          required
                          value={replySubject}
                          onChange={(e) => setReplySubject(e.target.value)}
                          className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
                        />
                      </div>

                      <div className="flex flex-col gap-xs">
                        <label
                          htmlFor="reply-body-input"
                          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          Reply Message <span className="text-warm-amber">*</span>
                        </label>
                        <textarea
                          id="reply-body-input"
                          rows={5}
                          required
                          value={replyBody}
                          onChange={(e) => setReplyBody(e.target.value)}
                          className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
                        />
                      </div>

                      <div className="flex justify-end gap-sm">
                        <button
                          type="button"
                          onClick={() => setReplyOpen(false)}
                          className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          <span>Preview Reply</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-md">
                      <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-sm">
                        <div className="font-label text-label-sm">
                          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            To:{' '}
                          </span>
                          <span className="text-light-on-surface dark:text-dark-on-surface">
                            {selected.email}
                          </span>
                        </div>
                        <div className="font-label text-label-sm">
                          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Subject:{' '}
                          </span>
                          <span className="text-light-on-surface dark:text-dark-on-surface">
                            {replySubject}
                          </span>
                        </div>
                        <div className="pt-sm border-t border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap">
                          {replyBody}
                        </div>
                      </div>

                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Automatic email sending is not enabled. Click <strong>Open in Email App</strong> to send via your own email client, then click <strong>Save Reply &amp; Mark Replied</strong> to log it in Supabase.
                      </p>

                      <div className="flex flex-wrap justify-end gap-sm">
                        <button
                          type="button"
                          disabled={sendingReply}
                          onClick={() => setPreviewMode(false)}
                          className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
                        >
                          Edit Draft
                        </button>
                        <button
                          type="button"
                          onClick={handleOpenEmailClient}
                          className="inline-flex items-center gap-xs px-md py-xs rounded-md border border-electric-teal text-light-primary dark:text-dark-primary font-body text-label-lg hover:bg-electric-teal/10"
                        >
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>Open in Email App</span>
                        </button>
                        <button
                          type="button"
                          disabled={sendingReply}
                          onClick={handleSaveReplyRecord}
                          className="inline-flex items-center gap-xs px-lg py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg disabled:opacity-60"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>{sendingReply ? 'Saving...' : 'Save Reply & Mark Replied'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
