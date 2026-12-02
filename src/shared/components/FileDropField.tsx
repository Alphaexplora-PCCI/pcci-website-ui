import { useId, useRef, useState } from 'react';
import { CheckCircle2, FileText, Upload, X } from 'lucide-react';
import { formatBytes } from '../utils/format';

interface FileDropFieldProps {
  label: string;
  hint?: string;
  file: File | null;
  error?: string | null;
  required?: boolean;
  onChange: (file: File | null) => void;
}

/** File picker with drag-and-drop. Accepts PDF/JPG/PNG up to 5 MB (validated in the ViewModel). */
export const FileDropField = ({ label, hint, file, error, required = true, onChange }: FileDropFieldProps) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-ink">
        {label} {required && <span className="text-maroon-700">*</span>}
      </p>
      {file ? (
        <div className="flex items-center gap-3 rounded-lg border border-green-700/30 bg-green-50 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-ink">{file.name}</span>
            <span className="block text-xs text-slate">{formatBytes(file.size)}</span>
          </span>
          <button type="button" onClick={() => onChange(null)} className="grid h-8 w-8 place-items-center rounded-md text-slate hover:bg-white" aria-label={`Remove ${file.name}`}>
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onChange(f);
          }}
          className={`flex cursor-pointer items-center gap-4 rounded-lg border border-dashed px-4 py-4 transition-colors ${
            error ? 'border-maroon-700 bg-maroon-700/5' : drag ? 'border-royal-600 bg-royal-50' : 'border-slate/40 bg-white hover:border-royal-600'
          }`}
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface text-slate">
            {drag ? <Upload className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
          </span>
          <span className="text-sm">
            <span className="font-semibold text-royal-600">Choose a file</span> <span className="text-slate">or drag it here</span>
            {hint && <span className="block text-xs text-slate">{hint}</span>}
            <span className="block text-xs text-slate">PDF, JPG or PNG · up to 5 MB</span>
          </span>
        </label>
      )}
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        className="sr-only"
        onChange={(e) => {
          onChange(e.target.files?.[0] ?? null);
          e.target.value = '';
        }}
      />
      {error && <p className="mt-1.5 text-sm font-medium text-maroon-700" role="alert">{error}</p>}
    </div>
  );
};
