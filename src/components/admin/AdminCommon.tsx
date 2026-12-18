import { type ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, Trash2, Upload } from 'lucide-react';

interface FieldProps {
  label: string;
  id: string;
  required?: boolean;
  hint?: string;
}

interface InputProps extends FieldProps {
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}

export function AdminInput({
  label,
  id,
  value,
  onChange,
  type = 'text',
  placeholder,
  required,
  hint,
}: InputProps) {
  return (
    <div className="flex flex-col gap-xs">
      <label
        htmlFor={id}
        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        {label} {required && <span className="text-warm-amber">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
      />
      {hint && (
        <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {hint}
        </span>
      )}
    </div>
  );
}

interface TextareaProps extends FieldProps {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}

export function AdminTextarea({
  label,
  id,
  value,
  onChange,
  rows = 3,
  placeholder,
  required,
  hint,
}: TextareaProps) {
  return (
    <div className="flex flex-col gap-xs">
      <label
        htmlFor={id}
        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        {label} {required && <span className="text-warm-amber">*</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
      />
      {hint && (
        <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {hint}
        </span>
      )}
    </div>
  );
}

interface SelectProps extends FieldProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

export function AdminSelect({ label, id, value, onChange, options, required }: SelectProps) {
  return (
    <div className="flex flex-col gap-xs">
      <label
        htmlFor={id}
        className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
      >
        {label} {required && <span className="text-warm-amber">*</span>}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-sm px-md py-sm focus:border-electric-teal focus:ring-0"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function StatusBanner({
  status,
}: {
  status: { type: 'success' | 'error'; message: string } | null;
}) {
  if (!status) return null;
  const isError = status.type === 'error';
  return (
    <div
      role="status"
      className={`rounded-md border px-md py-sm flex items-start gap-sm font-body text-body-sm ${
        isError
          ? 'border-red-500/40 bg-red-500/10 text-red-400'
          : 'border-electric-teal/40 bg-electric-teal/10 text-light-primary dark:text-dark-primary'
      }`}
    >
      {isError ? (
        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
      )}
      <span>{status.message}</span>
    </div>
  );
}

interface FileUploadControlProps {
  label: string;
  accept: string;
  currentUrl: string | null;
  uploading: boolean;
  isPdf?: boolean;
  onSelectFile: (file: File) => void;
  onRemove?: () => void;
}

export function FileUploadControl({
  label,
  accept,
  currentUrl,
  uploading,
  isPdf,
  onSelectFile,
  onRemove,
}: FileUploadControlProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low p-md flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-sm">
        <span className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
          {label}
        </span>

        <div className="flex items-center gap-sm">
          <label className="cursor-pointer inline-flex items-center gap-xs px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-90">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{uploading ? 'Uploading...' : currentUrl ? 'Replace File' : 'Upload File'}</span>
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>

          {currentUrl && onRemove && (
            <button
              type="button"
              onClick={onRemove}
              disabled={uploading}
              className="inline-flex items-center gap-xs px-sm py-xs rounded-md border border-red-500/40 text-red-400 font-label text-label-sm hover:bg-red-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {currentUrl && !isPdf && (
        <div className="flex items-center gap-md">
          <img
            src={currentUrl}
            alt="Uploaded preview"
            className="w-20 h-20 rounded-md object-cover border border-light-outline-variant dark:border-dark-outline-variant"
          />
          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline break-all"
          >
            Open current file
          </a>
        </div>
      )}

      {currentUrl && isPdf && (
        <a
          href={currentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline break-all"
        >
          Preview uploaded file ({currentUrl.split('/').pop()})
        </a>
      )}
    </div>
  );
}
