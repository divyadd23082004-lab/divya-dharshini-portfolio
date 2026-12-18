import { useEffect, useState, type FormEvent } from 'react';
import { Check, FileText, MailOpen, Trash2 } from 'lucide-react';
import {
  deleteContactMessage,
  markMessageRead,
  removeStorageFile,
  saveAbout,
  saveContactSettings,
  saveProfile,
  uploadStorageFile,
} from '../../services/portfolioService';
import type {
  AboutData,
  ContactMessage,
  ContactSettings,
  ProfileData,
} from '../../types/portfolio';
import {
  AdminInput,
  AdminTextarea,
  FileUploadControl,
  StatusBanner,
} from './AdminCommon';

/* ============================================================================
 * 1. PROFILE & HOME EDITOR
 * ============================================================================ */
export function ProfileEditor({
  initial,
  onSaved,
}: {
  initial: ProfileData;
  onSaved: (next: ProfileData) => void;
}) {
  const [form, setForm] = useState<ProfileData>(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const handlePhotoUpload = async (file: File) => {
    setUploading(true);
    setStatus(null);
    try {
      const { publicUrl, path } = await uploadStorageFile(
        'profile-images',
        file,
        'home',
        form.profile_image_path
      );
      const updated = await saveProfile({
        ...form,
        profile_image_url: publicUrl,
        profile_image_path: path,
      });
      setForm(updated);
      onSaved(updated);
      setStatus({ type: 'success', message: 'Home profile photo uploaded and saved.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Photo upload failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setUploading(true);
    setStatus(null);
    try {
      await removeStorageFile('profile-images', form.profile_image_path);
      const updated = await saveProfile({
        ...form,
        profile_image_url: '/images/profile-photo.png',
        profile_image_path: null,
      });
      setForm(updated);
      onSaved(updated);
      setStatus({ type: 'success', message: 'Custom photo removed; reverted to default portrait.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not remove photo.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!form.full_name.trim() || !form.headline.trim() || !form.intro.trim() || !form.email.trim()) {
      setStatus({ type: 'error', message: 'Name, headline, intro, and email are required.' });
      return;
    }
    setSaving(true);
    try {
      const saved = await saveProfile(form);
      setForm(saved);
      onSaved(saved);
      setStatus({ type: 'success', message: 'Home & Profile settings saved.' });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
      <StatusBanner status={status} />

      <FileUploadControl
        label="Profile Photo (Home Hero)"
        accept="image/jpeg,image/png,image/webp"
        currentUrl={form.profile_image_url}
        uploading={uploading}
        onSelectFile={handlePhotoUpload}
        onRemove={form.profile_image_path ? handleRemovePhoto : undefined}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
        <AdminInput
          id="prof-name"
          label="Full Name"
          required
          value={form.full_name}
          onChange={(v) => setForm({ ...form, full_name: v })}
        />
        <AdminInput
          id="prof-headline"
          label="Professional Headline"
          required
          value={form.headline}
          onChange={(v) => setForm({ ...form, headline: v })}
        />
        <AdminInput
          id="prof-avail"
          label="Availability Badge"
          value={form.availability_text}
          onChange={(v) => setForm({ ...form, availability_text: v })}
        />
        <AdminInput
          id="prof-location"
          label="Location"
          value={form.location ?? ''}
          onChange={(v) => setForm({ ...form, location: v })}
        />
        <AdminInput
          id="prof-email"
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={(v) => setForm({ ...form, email: v })}
        />
        <AdminInput
          id="prof-linkedin"
          label="LinkedIn URL"
          type="url"
          value={form.linkedin_url ?? ''}
          onChange={(v) => setForm({ ...form, linkedin_url: v })}
        />
        <AdminInput
          id="prof-github"
          label="GitHub URL"
          type="url"
          value={form.github_url ?? ''}
          onChange={(v) => setForm({ ...form, github_url: v })}
        />
      </div>

      <AdminTextarea
        id="prof-intro"
        label="Hero Introduction"
        required
        rows={3}
        value={form.intro}
        onChange={(v) => setForm({ ...form, intro: v })}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
        <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-md flex flex-col gap-sm">
          <AdminInput
            id="stat-1-val"
            label="Stat 1 Value"
            value={form.stat_1_value ?? ''}
            onChange={(v) => setForm({ ...form, stat_1_value: v })}
          />
          <AdminInput
            id="stat-1-lbl"
            label="Stat 1 Label"
            value={form.stat_1_label ?? ''}
            onChange={(v) => setForm({ ...form, stat_1_label: v })}
          />
        </div>
        <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-md flex flex-col gap-sm">
          <AdminInput
            id="stat-2-val"
            label="Stat 2 Value"
            value={form.stat_2_value ?? ''}
            onChange={(v) => setForm({ ...form, stat_2_value: v })}
          />
          <AdminInput
            id="stat-2-lbl"
            label="Stat 2 Label"
            value={form.stat_2_label ?? ''}
            onChange={(v) => setForm({ ...form, stat_2_label: v })}
          />
        </div>
        <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-md flex flex-col gap-sm">
          <AdminInput
            id="stat-3-val"
            label="Stat 3 Value"
            value={form.stat_3_value ?? ''}
            onChange={(v) => setForm({ ...form, stat_3_value: v })}
          />
          <AdminInput
            id="stat-3-lbl"
            label="Stat 3 Label"
            value={form.stat_3_label ?? ''}
            onChange={(v) => setForm({ ...form, stat_3_label: v })}
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-sm font-body text-body-sm">
        <input
          type="checkbox"
          checked={form.is_published}
          onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
          className="rounded border-light-outline-variant dark:border-dark-outline-variant text-electric-teal focus:ring-0"
        />
        <span>Publish profile on public portfolio</span>
      </label>

      <div className="flex flex-wrap justify-end gap-sm">
        <button
          type="button"
          onClick={() => {
            setForm(initial);
            setStatus(null);
          }}
          className="px-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
        >
          Cancel Changes
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-lg py-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}

/* ============================================================================
 * 2. ABOUT ME EDITOR
 * ============================================================================ */
export function AboutEditor({
  initial,
  profileId,
  onSaved,
}: {
  initial: AboutData;
  profileId: string;
  onSaved: (next: AboutData) => void;
}) {
  const [form, setForm] = useState<AboutData>(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const handlePhotoUpload = async (file: File) => {
    setUploading(true);
    setStatus(null);
    try {
      const { publicUrl, path } = await uploadStorageFile(
        'profile-images',
        file,
        'about',
        form.profile_image_path
      );
      const saved = await saveAbout({
        ...form,
        profile_id: profileId,
        profile_image_url: publicUrl,
        profile_image_path: path,
      });
      setForm(saved);
      onSaved(saved);
      setStatus({ type: 'success', message: 'About section photo updated.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Photo upload failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    setUploading(true);
    setStatus(null);
    try {
      await removeStorageFile('profile-images', form.profile_image_path);
      const saved = await saveAbout({
        ...form,
        profile_image_url: '/images/profile-photo.png',
        profile_image_path: null,
      });
      setForm(saved);
      onSaved(saved);
      setStatus({ type: 'success', message: 'About photo reset to default portrait.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not remove photo.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!form.bio_primary.trim()) {
      setStatus({ type: 'error', message: 'Primary biography is required.' });
      return;
    }
    setSaving(true);
    try {
      const saved = await saveAbout({ ...form, profile_id: profileId });
      setForm(saved);
      onSaved(saved);
      setStatus({ type: 'success', message: 'About section saved.' });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
      <StatusBanner status={status} />

      <FileUploadControl
        label="Profile Photo (About Section)"
        accept="image/jpeg,image/png,image/webp"
        currentUrl={form.profile_image_url}
        uploading={uploading}
        onSelectFile={handlePhotoUpload}
        onRemove={form.profile_image_path ? handleRemovePhoto : undefined}
      />

      <AdminTextarea
        id="about-bio-1"
        label="Primary Biography"
        required
        rows={3}
        value={form.bio_primary}
        onChange={(v) => setForm({ ...form, bio_primary: v })}
      />

      <AdminTextarea
        id="about-bio-2"
        label="Secondary Biography / Focus"
        rows={3}
        value={form.bio_secondary ?? ''}
        onChange={(v) => setForm({ ...form, bio_secondary: v })}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
        <AdminInput
          id="about-edu"
          label="Education Summary"
          value={form.education_summary ?? ''}
          onChange={(v) => setForm({ ...form, education_summary: v })}
        />
        <AdminInput
          id="about-interests"
          label="Career Interests"
          value={form.career_interests ?? ''}
          onChange={(v) => setForm({ ...form, career_interests: v })}
        />
        <AdminInput
          id="about-stack"
          label="Core Stack"
          value={form.core_stack ?? ''}
          onChange={(v) => setForm({ ...form, core_stack: v })}
        />
        <AdminInput
          id="about-loc"
          label="Location Note"
          value={form.location_note ?? ''}
          onChange={(v) => setForm({ ...form, location_note: v })}
        />
      </div>

      <label className="inline-flex items-center gap-sm font-body text-body-sm">
        <input
          type="checkbox"
          checked={form.is_published}
          onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
          className="rounded border-light-outline-variant dark:border-dark-outline-variant text-electric-teal focus:ring-0"
        />
        <span>Publish About Me section</span>
      </label>

      <div className="flex justify-end gap-sm">
        <button
          type="button"
          onClick={() => {
            setForm(initial);
            setStatus(null);
          }}
          className="px-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
        >
          Cancel Changes
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-lg py-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save About'}
        </button>
      </div>
    </form>
  );
}

/* ============================================================================
 * 3. RESUME PDF MANAGER
 * ============================================================================ */
export function ResumeEditor({
  profile,
  onSaved,
}: {
  profile: ProfileData;
  onSaved: (next: ProfileData) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleUpload = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setStatus({ type: 'error', message: 'Only PDF files are allowed for resumes.' });
      return;
    }
    setUploading(true);
    setStatus(null);
    try {
      const { publicUrl, path } = await uploadStorageFile(
        'resumes',
        file,
        'resume',
        profile.resume_path
      );
      const saved = await saveProfile({
        ...profile,
        resume_url: publicUrl,
        resume_path: path,
        resume_filename: file.name,
      });
      onSaved(saved);
      setStatus({ type: 'success', message: `Resume "${file.name}" uploaded and published.` });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Resume upload failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    setUploading(true);
    setStatus(null);
    try {
      await removeStorageFile('resumes', profile.resume_path);
      const saved = await saveProfile({
        ...profile,
        resume_url: null,
        resume_path: null,
        resume_filename: null,
      });
      onSaved(saved);
      setStatus({ type: 'success', message: 'Resume PDF deleted.' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not delete resume.',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <StatusBanner status={status} />

      <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-lg flex flex-col gap-md">
        <div className="flex items-center gap-sm">
          <FileText className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
            Current Resume PDF
          </h3>
        </div>

        {profile.resume_url ? (
          <div className="flex flex-wrap items-center justify-between gap-md">
            <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
              {profile.resume_filename || 'Uploaded Resume.pdf'}
            </span>
            <a
              href={profile.resume_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-md py-xs rounded-md border border-electric-teal font-label text-label-sm text-light-primary dark:text-dark-primary hover:bg-electric-teal/10"
            >
              Open / Download PDF
            </a>
          </div>
        ) : (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No resume PDF uploaded yet. Upload your latest resume PDF below to activate the public &ldquo;Download Resume&rdquo; buttons.
          </p>
        )}
      </div>

      <FileUploadControl
        label="Upload or Replace Resume PDF"
        accept="application/pdf"
        currentUrl={profile.resume_url}
        uploading={uploading}
        isPdf
        onSelectFile={handleUpload}
        onRemove={profile.resume_url ? handleDelete : undefined}
      />
    </div>
  );
}

/* ============================================================================
 * 4. CONTACT SETTINGS & MESSAGES INBOX
 * ============================================================================ */
export function ContactEditor({
  initial,
  messages,
  onSaved,
  onMessagesChange,
}: {
  initial: ContactSettings;
  messages: ContactMessage[];
  onSaved: (next: ContactSettings) => void;
  onMessagesChange: (next: ContactMessage[]) => void;
}) {
  const [form, setForm] = useState<ContactSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (!form.email.trim() || !form.intro_text.trim()) {
      setStatus({ type: 'error', message: 'Contact email and intro text are required.' });
      return;
    }
    setSaving(true);
    try {
      const saved = await saveContactSettings(form);
      setForm(saved);
      onSaved(saved);
      setStatus({ type: 'success', message: 'Contact settings saved.' });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRead = async (msg: ContactMessage) => {
    try {
      await markMessageRead(msg.id, !msg.is_read);
      onMessagesChange(
        messages.map((m) => (m.id === msg.id ? { ...m, is_read: !m.is_read } : m))
      );
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Update failed.' });
    }
  };

  const handleDeleteMsg = async (id: string) => {
    try {
      await deleteContactMessage(id);
      onMessagesChange(messages.filter((m) => m.id !== id));
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="flex flex-col gap-2xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
        <StatusBanner status={status} />

        <AdminTextarea
          id="contact-intro"
          label="Contact Intro Text"
          required
          rows={2}
          value={form.intro_text}
          onChange={(v) => setForm({ ...form, intro_text: v })}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
          <AdminInput
            id="contact-email-set"
            label="Public Email"
            type="email"
            required
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <AdminInput
            id="contact-loc-set"
            label="Location"
            value={form.location ?? ''}
            onChange={(v) => setForm({ ...form, location: v })}
          />
          <AdminInput
            id="contact-linkedin-set"
            label="LinkedIn URL"
            type="url"
            value={form.linkedin_url ?? ''}
            onChange={(v) => setForm({ ...form, linkedin_url: v })}
          />
          <AdminInput
            id="contact-github-set"
            label="GitHub URL"
            type="url"
            value={form.github_url ?? ''}
            onChange={(v) => setForm({ ...form, github_url: v })}
          />
        </div>

        <label className="inline-flex items-center gap-sm font-body text-body-sm">
          <input
            type="checkbox"
            checked={form.form_enabled}
            onChange={(e) => setForm({ ...form, form_enabled: e.target.checked })}
            className="rounded border-light-outline-variant dark:border-dark-outline-variant text-electric-teal focus:ring-0"
          />
          <span>Enable public contact form</span>
        </label>

        <div className="flex justify-end gap-sm">
          <button
            type="button"
            onClick={() => setForm(initial)}
            className="px-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
          >
            Cancel Changes
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-lg py-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Contact Settings'}
          </button>
        </div>
      </form>

      {/* Contact Messages Inbox */}
      <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-lg flex flex-col gap-md">
        <div className="flex items-center gap-sm">
          <MailOpen className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Submitted Messages ({messages.length})
          </h3>
        </div>

        {messages.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No messages received yet.
          </p>
        ) : (
          <div className="flex flex-col gap-sm">
            {messages.map((msg) => (
              <article
                key={msg.id}
                className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <div>
                    <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {msg.sender_name}
                    </span>{' '}
                    <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                      &lt;{msg.sender_email}&gt;
                    </span>
                  </div>
                  <div className="flex items-center gap-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleRead(msg)}
                      className="inline-flex items-center gap-xs px-sm py-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{msg.is_read ? 'Read' : 'Mark Read'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMsg(msg.id)}
                      aria-label="Delete message"
                      className="p-xs rounded border border-red-500/40 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-pre-wrap">
                  {msg.message}
                </p>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {new Date(msg.created_at).toLocaleString()}
                </span>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
