import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import {
  deleteAchievement,
  deleteCertification,
  deleteEducation,
  deleteProject,
  deleteSkill,
  removeStorageFile,
  uploadStorageFile,
  upsertAchievement,
  upsertCertification,
  upsertEducation,
  upsertProject,
  upsertSkill,
} from '../../services/portfolioService';
import type {
  AchievementItem,
  CertificationItem,
  EducationItem,
  ProjectItem,
  SkillItem,
} from '../../types/portfolio';
import {
  AdminInput,
  AdminSelect,
  AdminTextarea,
  FileUploadControl,
  StatusBanner,
} from './AdminCommon';

/* ============================================================================
 * 1. SKILLS MANAGER
 * ============================================================================ */
const EMPTY_SKILL = {
  id: '',
  name: '',
  category: 'Programming & Databases',
  display_order: 1,
  is_published: true,
};

export function SkillsManager({
  items,
  onChange,
}: {
  items: SkillItem[];
  onChange: (next: SkillItem[]) => void;
}) {
  const [editing, setEditing] = useState<SkillItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.category.trim()) {
      setStatus({ type: 'error', message: 'Skill name and category are required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const saved = await upsertSkill({
        id: editing.id || undefined,
        name: editing.name.trim(),
        category: editing.category.trim(),
        display_order: Number(editing.display_order) || 0,
        is_published: editing.is_published,
      });
      const next = editing.id
        ? items.map((x) => (x.id === saved.id ? saved : x))
        : [...items, saved];
      onChange(next.sort((a, b) => a.display_order - b.display_order));
      setEditing(null);
      setStatus({ type: 'success', message: `Skill "${saved.name}" saved.` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: SkillItem) => {
    if (!window.confirm(`Delete skill "${item.name}"?`)) return;
    setStatus(null);
    try {
      await deleteSkill(item.id);
      onChange(items.filter((x) => x.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setStatus({ type: 'success', message: `Deleted "${item.name}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center justify-between gap-md">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {items.length} skills stored
        </span>
        <button
          type="button"
          onClick={() =>
            setEditing({
              ...EMPTY_SKILL,
              display_order: items.length + 1,
            })
          }
          className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      <StatusBanner status={status} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-electric-teal/50 bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md"
        >
          <h3 className="font-headline text-title-md">
            {editing.id ? 'Edit Skill' : 'New Skill'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            <AdminInput
              id="skill-name"
              label="Skill Name"
              required
              value={editing.name}
              onChange={(v) => setEditing({ ...editing, name: v })}
            />
            <AdminInput
              id="skill-cat"
              label="Category"
              required
              value={editing.category}
              onChange={(v) => setEditing({ ...editing, category: v })}
            />
            <AdminInput
              id="skill-order"
              label="Display Order"
              type="number"
              value={String(editing.display_order)}
              onChange={(v) => setEditing({ ...editing, display_order: Number(v) || 0 })}
            />
          </div>

          <label className="inline-flex items-center gap-sm font-body text-body-sm">
            <input
              type="checkbox"
              checked={editing.is_published}
              onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              className="rounded text-electric-teal focus:ring-0"
            />
            <span>Published</span>
          </label>

          <div className="flex justify-end gap-sm">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
            >
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low px-md py-sm flex items-center justify-between gap-sm"
          >
            <div className="flex flex-col">
              <span className="font-headline text-title-md">{item.name}</span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.category} • #{item.display_order} {!item.is_published && '• Draft'}
              </span>
            </div>
            <div className="flex items-center gap-xs">
              <button
                type="button"
                onClick={() => setEditing(item)}
                aria-label={`Edit ${item.name}`}
                className="p-xs rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-electric-teal"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                aria-label={`Delete ${item.name}`}
                className="p-xs rounded border border-red-500/40 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. PROJECTS MANAGER
 * ============================================================================ */
const EMPTY_PROJECT: ProjectItem = {
  id: '',
  title: '',
  category: 'ml',
  category_label: 'Machine Learning',
  description: '',
  metric_badge: '',
  highlights: [],
  technologies: [],
  image_url: null,
  image_path: null,
  github_url: '',
  demo_url: '',
  display_order: 1,
  is_published: true,
};

export function ProjectsManager({
  items,
  onChange,
}: {
  items: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
}) {
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [techInput, setTechInput] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const openEditor = (item: ProjectItem) => {
    setEditing({ ...item });
    setTechInput(item.technologies.join(', '));
    setHighlightsInput(item.highlights.join('\n'));
    setStatus(null);
  };

  const handleImageUpload = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    setStatus(null);
    try {
      const { publicUrl, path } = await uploadStorageFile(
        'project-images',
        file,
        'projects',
        editing.image_path
      );
      setEditing({ ...editing, image_url: publicUrl, image_path: path });
      setStatus({ type: 'success', message: 'Project image uploaded. Click Save Project to apply.' });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!editing) return;
    setUploading(true);
    try {
      await removeStorageFile('project-images', editing.image_path);
      setEditing({ ...editing, image_url: null, image_path: null });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      setStatus({ type: 'error', message: 'Project title is required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const technologies = techInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const highlights = highlightsInput
        .split('\n')
        .map((h) => h.trim())
        .filter(Boolean);

      const saved = await upsertProject({
        id: editing.id || undefined,
        title: editing.title.trim(),
        category: editing.category,
        category_label: editing.category_label.trim() || 'Project',
        description: editing.description?.trim() || null,
        metric_badge: editing.metric_badge?.trim() || null,
        highlights,
        technologies,
        image_url: editing.image_url,
        image_path: editing.image_path,
        github_url: editing.github_url?.trim() || null,
        demo_url: editing.demo_url?.trim() || null,
        display_order: Number(editing.display_order) || 0,
        is_published: editing.is_published,
      });

      const next = editing.id
        ? items.map((x) => (x.id === saved.id ? saved : x))
        : [...items, saved];
      onChange(next.sort((a, b) => a.display_order - b.display_order));
      setEditing(null);
      setStatus({ type: 'success', message: `Project "${saved.title}" saved.` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ProjectItem) => {
    if (!window.confirm(`Delete project "${item.title}"?`)) return;
    try {
      await deleteProject(item);
      onChange(items.filter((x) => x.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setStatus({ type: 'success', message: `Deleted "${item.title}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center justify-between gap-md">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {items.length} projects stored
        </span>
        <button
          type="button"
          onClick={() => openEditor({ ...EMPTY_PROJECT, display_order: items.length + 1 })}
          className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      <StatusBanner status={status} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-electric-teal/50 bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md"
        >
          <h3 className="font-headline text-title-md">
            {editing.id ? 'Edit Project' : 'New Project'}
          </h3>

          <FileUploadControl
            label="Project Cover Image (Optional)"
            accept="image/jpeg,image/png,image/webp"
            currentUrl={editing.image_url}
            uploading={uploading}
            onSelectFile={handleImageUpload}
            onRemove={editing.image_url ? handleRemoveImage : undefined}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <AdminInput
              id="proj-title"
              label="Project Title"
              required
              value={editing.title}
              onChange={(v) => setEditing({ ...editing, title: v })}
            />
            <AdminSelect
              id="proj-cat"
              label="Filter Category"
              value={editing.category}
              onChange={(v) => setEditing({ ...editing, category: v })}
              options={[
                { value: 'ml', label: 'ML / AI' },
                { value: 'bigdata', label: 'Big Data' },
                { value: 'analytics', label: 'Analytics' },
              ]}
            />
            <AdminInput
              id="proj-cat-label"
              label="Display Category Label"
              value={editing.category_label}
              onChange={(v) => setEditing({ ...editing, category_label: v })}
            />
            <AdminInput
              id="proj-metric"
              label="Metric Badge (Verified only)"
              placeholder="e.g. 90%+ Accuracy"
              value={editing.metric_badge ?? ''}
              onChange={(v) => setEditing({ ...editing, metric_badge: v })}
            />
            <AdminInput
              id="proj-github"
              label="GitHub URL"
              type="url"
              value={editing.github_url ?? ''}
              onChange={(v) => setEditing({ ...editing, github_url: v })}
            />
            <AdminInput
              id="proj-demo"
              label="Live Demo URL"
              type="url"
              value={editing.demo_url ?? ''}
              onChange={(v) => setEditing({ ...editing, demo_url: v })}
            />
            <AdminInput
              id="proj-tech"
              label="Technologies (comma-separated)"
              placeholder="Python, Hadoop, Spark"
              value={techInput}
              onChange={setTechInput}
            />
            <AdminInput
              id="proj-order"
              label="Display Order"
              type="number"
              value={String(editing.display_order)}
              onChange={(v) => setEditing({ ...editing, display_order: Number(v) || 0 })}
            />
          </div>

          <AdminTextarea
            id="proj-desc"
            label="Project Description"
            rows={3}
            value={editing.description ?? ''}
            onChange={(v) => setEditing({ ...editing, description: v })}
          />

          <AdminTextarea
            id="proj-highlights"
            label="Verified Outcomes / Bullet Points (one per line)"
            rows={3}
            value={highlightsInput}
            onChange={setHighlightsInput}
          />

          <label className="inline-flex items-center gap-sm font-body text-body-sm">
            <input
              type="checkbox"
              checked={editing.is_published}
              onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              className="rounded text-electric-teal focus:ring-0"
            />
            <span>Published</span>
          </label>

          <div className="flex justify-end gap-sm">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
            >
              {saving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-sm">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex items-center justify-between gap-md"
          >
            <div className="flex flex-col gap-xs">
              <span className="font-headline text-title-md">{item.title}</span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.category_label} • {item.technologies.join(', ') || 'No stack listed'}{' '}
                {!item.is_published && '• Draft'}
              </span>
            </div>
            <div className="flex items-center gap-xs shrink-0">
              <button
                type="button"
                onClick={() => openEditor(item)}
                aria-label={`Edit ${item.title}`}
                className="p-xs rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-electric-teal"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                aria-label={`Delete ${item.title}`}
                className="p-xs rounded border border-red-500/40 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. EDUCATION MANAGER (M.Sc., B.Sc., HSC, SSLC)
 * ============================================================================ */
const EMPTY_EDU: EducationItem = {
  id: '',
  level: 'SSLC',
  degree: '',
  institution: '',
  period: '',
  score: '',
  highlights: '',
  is_brief: true,
  display_order: 4,
  is_published: true,
};

export function EducationManager({
  items,
  onChange,
}: {
  items: EducationItem[];
  onChange: (next: EducationItem[]) => void;
}) {
  const [editing, setEditing] = useState<EducationItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.degree.trim() || !editing.institution.trim() || !editing.period.trim()) {
      setStatus({ type: 'error', message: 'Degree/title, institution, and period are required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const saved = await upsertEducation({
        id: editing.id || undefined,
        level: editing.level.trim() || 'Education',
        degree: editing.degree.trim(),
        institution: editing.institution.trim(),
        period: editing.period.trim(),
        score: editing.score?.trim() || null,
        highlights: editing.highlights?.trim() || null,
        is_brief: editing.is_brief,
        display_order: Number(editing.display_order) || 0,
        is_published: editing.is_published,
      });
      const next = editing.id
        ? items.map((x) => (x.id === saved.id ? saved : x))
        : [...items, saved];
      onChange(next.sort((a, b) => a.display_order - b.display_order));
      setEditing(null);
      setStatus({ type: 'success', message: `Saved "${saved.degree}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: EducationItem) => {
    if (!window.confirm(`Delete education record "${item.degree}"?`)) return;
    try {
      await deleteEducation(item.id);
      onChange(items.filter((x) => x.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setStatus({ type: 'success', message: `Deleted "${item.degree}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center justify-between gap-md">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Add M.Sc., B.Sc., HSC, or verified SSLC records
        </span>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_EDU, display_order: items.length + 1 })}
          className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </button>
      </div>

      <StatusBanner status={status} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-electric-teal/50 bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md"
        >
          <h3 className="font-headline text-title-md">
            {editing.id ? 'Edit Education' : 'New Education Entry'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <AdminSelect
              id="edu-level"
              label="Level"
              value={editing.level}
              onChange={(v) => setEditing({ ...editing, level: v })}
              options={[
                { value: 'Postgraduate', label: 'Postgraduate (M.Sc.)' },
                { value: 'Undergraduate', label: 'Undergraduate (B.Sc.)' },
                { value: 'HSC', label: 'HSC' },
                { value: 'SSLC', label: 'SSLC' },
              ]}
            />
            <AdminInput
              id="edu-degree"
              label="Degree / Qualification"
              required
              value={editing.degree}
              onChange={(v) => setEditing({ ...editing, degree: v })}
            />
            <AdminInput
              id="edu-inst"
              label="Institution / School"
              required
              value={editing.institution}
              onChange={(v) => setEditing({ ...editing, institution: v })}
            />
            <AdminInput
              id="edu-period"
              label="Period / Year"
              required
              placeholder="e.g. 2019 – 2020"
              value={editing.period}
              onChange={(v) => setEditing({ ...editing, period: v })}
            />
            <AdminInput
              id="edu-score"
              label="CGPA / Percentage"
              placeholder="e.g. 8.39/10 or 78.8%"
              value={editing.score ?? ''}
              onChange={(v) => setEditing({ ...editing, score: v })}
            />
            <AdminInput
              id="edu-order"
              label="Display Order"
              type="number"
              value={String(editing.display_order)}
              onChange={(v) => setEditing({ ...editing, display_order: Number(v) || 0 })}
            />
          </div>

          <AdminInput
            id="edu-highlights"
            label="Coursework / Highlights (optional)"
            value={editing.highlights ?? ''}
            onChange={(v) => setEditing({ ...editing, highlights: v })}
          />

          <div className="flex flex-wrap gap-lg">
            <label className="inline-flex items-center gap-sm font-body text-body-sm">
              <input
                type="checkbox"
                checked={editing.is_brief}
                onChange={(e) => setEditing({ ...editing, is_brief: e.target.checked })}
                className="rounded text-electric-teal focus:ring-0"
              />
              <span>Keep school summary brief</span>
            </label>

            <label className="inline-flex items-center gap-sm font-body text-body-sm">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="rounded text-electric-teal focus:ring-0"
              />
              <span>Published</span>
            </label>
          </div>

          <div className="flex justify-end gap-sm">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
            >
              {saving ? 'Saving...' : 'Save Education'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-sm">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex items-center justify-between gap-md"
          >
            <div className="flex flex-col gap-xs">
              <span className="font-headline text-title-md">
                {item.degree} — {item.score || 'No score'}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.institution} ({item.period}) {!item.is_published && '• Draft'}
              </span>
            </div>
            <div className="flex items-center gap-xs shrink-0">
              <button
                type="button"
                onClick={() => setEditing(item)}
                aria-label={`Edit ${item.degree}`}
                className="p-xs rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-electric-teal"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                aria-label={`Delete ${item.degree}`}
                className="p-xs rounded border border-red-500/40 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. CERTIFICATIONS MANAGER (with Certificate File Upload)
 * ============================================================================ */
const EMPTY_CERT: CertificationItem = {
  id: '',
  title: '',
  issuer: '',
  year: '',
  description: '',
  certificate_url: null,
  certificate_path: null,
  display_order: 1,
  is_published: true,
};

export function CertificationsManager({
  items,
  onChange,
}: {
  items: CertificationItem[];
  onChange: (next: CertificationItem[]) => void;
}) {
  const [editing, setEditing] = useState<CertificationItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleCertUpload = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    setStatus(null);
    try {
      const { publicUrl, path } = await uploadStorageFile(
        'certificates',
        file,
        'certs',
        editing.certificate_path
      );
      setEditing({ ...editing, certificate_url: publicUrl, certificate_path: path });
      setStatus({ type: 'success', message: 'Certificate file uploaded. Click Save to store.' });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveCertFile = async () => {
    if (!editing) return;
    setUploading(true);
    try {
      await removeStorageFile('certificates', editing.certificate_path);
      setEditing({ ...editing, certificate_url: null, certificate_path: null });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.issuer.trim()) {
      setStatus({ type: 'error', message: 'Title and issuer are required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const saved = await upsertCertification({
        id: editing.id || undefined,
        title: editing.title.trim(),
        issuer: editing.issuer.trim(),
        year: editing.year?.trim() || null,
        description: editing.description?.trim() || null,
        certificate_url: editing.certificate_url,
        certificate_path: editing.certificate_path,
        display_order: Number(editing.display_order) || 0,
        is_published: editing.is_published,
      });
      const next = editing.id
        ? items.map((x) => (x.id === saved.id ? saved : x))
        : [...items, saved];
      onChange(next.sort((a, b) => a.display_order - b.display_order));
      setEditing(null);
      setStatus({ type: 'success', message: `Saved certification "${saved.title}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: CertificationItem) => {
    if (!window.confirm(`Delete certification "${item.title}"?`)) return;
    try {
      await deleteCertification(item);
      onChange(items.filter((x) => x.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setStatus({ type: 'success', message: `Deleted "${item.title}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center justify-between gap-md">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {items.length} certifications stored
        </span>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_CERT, display_order: items.length + 1 })}
          className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Certification</span>
        </button>
      </div>

      <StatusBanner status={status} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-electric-teal/50 bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md"
        >
          <h3 className="font-headline text-title-md">
            {editing.id ? 'Edit Certification' : 'New Certification'}
          </h3>

          <FileUploadControl
            label="Certificate File (PDF or Image)"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            currentUrl={editing.certificate_url}
            uploading={uploading}
            isPdf={Boolean(editing.certificate_url?.toLowerCase().endsWith('.pdf'))}
            onSelectFile={handleCertUpload}
            onRemove={editing.certificate_url ? handleRemoveCertFile : undefined}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            <AdminInput
              id="cert-title"
              label="Certification Title"
              required
              value={editing.title}
              onChange={(v) => setEditing({ ...editing, title: v })}
            />
            <AdminInput
              id="cert-issuer"
              label="Issuer / Organization"
              required
              value={editing.issuer}
              onChange={(v) => setEditing({ ...editing, issuer: v })}
            />
            <AdminInput
              id="cert-year"
              label="Year (optional)"
              value={editing.year ?? ''}
              onChange={(v) => setEditing({ ...editing, year: v })}
            />
          </div>

          <AdminTextarea
            id="cert-desc"
            label="Description (optional)"
            rows={2}
            value={editing.description ?? ''}
            onChange={(v) => setEditing({ ...editing, description: v })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-md items-center">
            <AdminInput
              id="cert-order"
              label="Display Order"
              type="number"
              value={String(editing.display_order)}
              onChange={(v) => setEditing({ ...editing, display_order: Number(v) || 0 })}
            />
            <label className="inline-flex items-center gap-sm font-body text-body-sm pt-md">
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="rounded text-electric-teal focus:ring-0"
              />
              <span>Published</span>
            </label>
          </div>

          <div className="flex justify-end gap-sm">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
            >
              {saving ? 'Saving...' : 'Save Certification'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-sm">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex items-center justify-between gap-md"
          >
            <div className="flex flex-col gap-xs">
              <span className="font-headline text-title-md">{item.title}</span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.issuer}
                {item.year ? ` • ${item.year}` : ''}{' '}
                {item.certificate_url ? '• File attached' : ''}{' '}
                {!item.is_published && '• Draft'}
              </span>
            </div>
            <div className="flex items-center gap-xs shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditing(item);
                  setStatus(null);
                }}
                aria-label={`Edit ${item.title}`}
                className="p-xs rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-electric-teal"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                aria-label={`Delete ${item.title}`}
                className="p-xs rounded border border-red-500/40 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. ACHIEVEMENTS MANAGER
 * ============================================================================ */
const EMPTY_ACHIEVEMENT: AchievementItem = {
  id: '',
  metric_value: '',
  title: '',
  description: '',
  display_order: 1,
  is_published: true,
};

export function AchievementsManager({
  items,
  onChange,
}: {
  items: AchievementItem[];
  onChange: (next: AchievementItem[]) => void;
}) {
  const [editing, setEditing] = useState<AchievementItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.metric_value.trim() || !editing.title.trim() || !editing.description.trim()) {
      setStatus({ type: 'error', message: 'Metric value, title, and description are required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const saved = await upsertAchievement({
        id: editing.id || undefined,
        metric_value: editing.metric_value.trim(),
        title: editing.title.trim(),
        description: editing.description.trim(),
        display_order: Number(editing.display_order) || 0,
        is_published: editing.is_published,
      });
      const next = editing.id
        ? items.map((x) => (x.id === saved.id ? saved : x))
        : [...items, saved];
      onChange(next.sort((a, b) => a.display_order - b.display_order));
      setEditing(null);
      setStatus({ type: 'success', message: `Saved "${saved.title}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AchievementItem) => {
    if (!window.confirm(`Delete achievement "${item.title}"?`)) return;
    try {
      await deleteAchievement(item.id);
      onChange(items.filter((x) => x.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
      setStatus({ type: 'success', message: `Deleted "${item.title}".` });
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center justify-between gap-md">
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {items.length} achievements stored
        </span>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_ACHIEVEMENT, display_order: items.length + 1 })}
          className="inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      <StatusBanner status={status} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-electric-teal/50 bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md"
        >
          <h3 className="font-headline text-title-md">
            {editing.id ? 'Edit Achievement' : 'New Achievement'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            <AdminInput
              id="ach-metric"
              label="Highlight Metric"
              required
              placeholder="e.g. 7th Rank"
              value={editing.metric_value}
              onChange={(v) => setEditing({ ...editing, metric_value: v })}
            />
            <AdminInput
              id="ach-title"
              label="Title"
              required
              value={editing.title}
              onChange={(v) => setEditing({ ...editing, title: v })}
            />
            <AdminInput
              id="ach-order"
              label="Display Order"
              type="number"
              value={String(editing.display_order)}
              onChange={(v) => setEditing({ ...editing, display_order: Number(v) || 0 })}
            />
          </div>

          <AdminTextarea
            id="ach-desc"
            label="Description"
            required
            rows={2}
            value={editing.description}
            onChange={(v) => setEditing({ ...editing, description: v })}
          />

          <label className="inline-flex items-center gap-sm font-body text-body-sm">
            <input
              type="checkbox"
              checked={editing.is_published}
              onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
              className="rounded text-electric-teal focus:ring-0"
            />
            <span>Published</span>
          </label>

          <div className="flex justify-end gap-sm">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
            >
              {saving ? 'Saving...' : 'Save Achievement'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-sm">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex items-center justify-between gap-md"
          >
            <div className="flex flex-col gap-xs">
              <span className="font-headline text-title-md">
                <span className="text-warm-amber">{item.metric_value}</span> — {item.title}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.description} {!item.is_published && '• Draft'}
              </span>
            </div>
            <div className="flex items-center gap-xs shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditing(item);
                  setStatus(null);
                }}
                aria-label={`Edit ${item.title}`}
                className="p-xs rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-electric-teal"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                aria-label={`Delete ${item.title}`}
                className="p-xs rounded border border-red-500/40 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
