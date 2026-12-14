import { useId, useState, type DragEvent } from 'react';
import { Check, ImagePlus, Loader2 } from 'lucide-react';
import type { ImageFolder, ImageRole, UploadedImage } from '../../../shared/models/adminService';
import { IMAGE_ACCEPT, ROLE_LABEL, fileSize, useImageUpload } from '../viewModels/useImageUpload';
import { TextAction } from './adminUi';

/** What the server does to every image, shown under each upload field. */
const CHECKLIST = [
  'Converted to sRGB, so colours look right in every browser',
  'EXIF and GPS data removed (privacy, smaller file)',
  'Resized by use: hero 2560px, content 1600px, thumbnail 800px (never enlarged)',
  'Saved as JPEG at about 82% quality, aiming under 500 KB to 1 MB; PNG only when the image has transparency',
  'Renamed in lowercase-hyphenated form from the title, for SEO',
];

export const ImageChecklist = () => (
  <details className="group mt-2 text-[13px] text-adm-muted">
    <summary className="cursor-pointer select-none text-adm-primary-text underline-offset-[3px] hover:underline">What happens to the file</summary>
    <ul className="mt-2 space-y-1">
      {CHECKLIST.map((c) => (
        <li key={c} className="flex gap-2">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-adm-success-text" aria-hidden />
          {c}
        </li>
      ))}
    </ul>
    <p className="mt-2">Upload the original export (JPEG, PNG, WebP, AVIF or TIFF). SVG logos are not accepted; send them to the developer.</p>
  </details>
);

/** "news-cover-k3p9.jpg · 2560 × 1440 · JPEG · 412 KB (was 6.1 MB)" */
const Result = ({ img }: { img: UploadedImage }) => (
  <p className="mt-2 text-[13px] text-adm-muted" role="status">
    Saved as <span className="font-medium text-adm-text">{img.fileName}</span> · {img.width} × {img.height} · {img.format} · {fileSize(img.size)}
    {img.originalSize > img.size ? ` (was ${fileSize(img.originalSize)})` : ''}
  </p>
);

const useDrop = (onFiles: (files: File[]) => void, disabled: boolean) => {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragOver: (e: DragEvent) => {
        if (disabled) return;
        e.preventDefault();
        setOver(true);
      },
      onDragLeave: () => setOver(false),
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        setOver(false);
        if (!disabled) onFiles(Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/')));
      },
    },
  };
};

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  role: ImageRole;
  folder: ImageFolder;
  /** The title the file is named after. */
  name?: string;
  hint?: string;
  error?: string;
  /** Preview shape. */
  aspect?: 'video' | 'square';
}

/**
 * One image (a cover, header photo or portrait). Same behaviour everywhere:
 * choose or drop the raw file, the server processes and stores it, and the
 * preview shows the result.
 */
export const ImageUploadField = ({ label, value, onChange, role, folder, name, hint, error, aspect = 'video' }: ImageUploadFieldProps) => {
  const id = useId();
  const { busy, last, upload } = useImageUpload({ role, folder, name });
  const pick = async (files: File[]) => {
    const [img] = await upload(files.slice(0, 1));
    if (img) onChange(img.url);
  };
  const drop = useDrop((f) => void pick(f), busy);

  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[13px] font-medium text-adm-text" id={`${id}-label`}>
        {label}
      </span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          {...drop.handlers}
          className={`relative w-full shrink-0 overflow-hidden rounded-[3px] border bg-adm-subtle sm:w-64 ${aspect === 'square' ? 'aspect-square sm:w-40' : 'aspect-video'} ${
            drop.over ? 'border-adm-accent' : error ? 'border-adm-danger' : 'border-adm-line'
          }`}
        >
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center p-3 text-center text-[13px] text-adm-muted">
              <span>
                <ImagePlus className="mx-auto mb-1 h-5 w-5" aria-hidden />
                Drop an image here
              </span>
            </div>
          )}
          {busy && (
            <div className="absolute inset-0 grid place-items-center bg-adm-panel/80 text-[13px] text-adm-text">
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Processing…
              </span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className={`inline-flex h-9 cursor-pointer items-center rounded-[3px] border border-adm-line px-3 text-sm font-medium text-adm-strong hover:bg-adm-subtle ${busy ? 'pointer-events-none opacity-60' : ''}`}>
              {value ? 'Replace image' : 'Upload image'}
              <input
                type="file"
                accept={IMAGE_ACCEPT}
                className="sr-only"
                aria-labelledby={`${id}-label`}
                disabled={busy}
                onChange={(e) => {
                  void pick(Array.from(e.target.files ?? []));
                  e.target.value = '';
                }}
              />
            </label>
            {value && !busy && (
              <TextAction tone="danger" onClick={() => onChange('')}>
                Remove
              </TextAction>
            )}
          </div>
          <p className="mt-2 text-[13px] text-adm-muted">{hint ?? ROLE_LABEL[role]}</p>
          {last && value === last.url && <Result img={last} />}
          {error && (
            <p className="mt-1.5 text-[13px] text-adm-danger-text" role="alert">
              {error}
            </p>
          )}
          <ImageChecklist />
        </div>
      </div>
    </div>
  );
};

export interface PhotoItem {
  src: string;
  caption: string;
}

interface PhotosFieldProps {
  label: string;
  photos: PhotoItem[];
  onChange: (photos: PhotoItem[]) => void;
  folder: ImageFolder;
  name?: string;
  /** Show a caption box under each photo. */
  captions?: boolean;
  max?: number;
  hint?: string;
}

/** Several photos (an album, an event's extra photos), uploaded the same way as a single image. */
export const PhotosField = ({ label, photos, onChange, folder, name, captions = false, max = 40, hint }: PhotosFieldProps) => {
  const id = useId();
  const { busy, upload } = useImageUpload({ role: 'content', folder, name });
  const room = Math.max(0, max - photos.length);
  const add = async (files: File[]) => {
    const imgs = await upload(files.slice(0, room));
    if (imgs.length) onChange([...photos, ...imgs.map((i) => ({ src: i.url, caption: '' }))]);
  };
  const drop = useDrop((f) => void add(f), busy || room === 0);
  const update = (i: number, patch: Partial<PhotoItem>) => onChange(photos.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  const move = (i: number, by: number) => {
    const j = i + by;
    if (j < 0 || j >= photos.length) return;
    const next = [...photos];
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };

  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[13px] font-medium text-adm-text" id={`${id}-label`}>
        {label} <span className="font-normal text-adm-muted">({photos.length} of {max})</span>
      </span>
      {photos.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((p, i) => (
            <li key={`${p.src}-${i}`} className="min-w-0">
              <div className="aspect-video overflow-hidden rounded-[3px] border border-adm-line bg-adm-subtle">
                {p.src ? <img src={p.src} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-[12px] text-adm-muted">No file</div>}
              </div>
              {captions && (
                <input
                  value={p.caption}
                  onChange={(e) => update(i, { caption: e.target.value })}
                  placeholder="Caption"
                  aria-label={`Caption for photo ${i + 1}`}
                  className="adm-input mt-1.5 !min-h-8 text-[13px]"
                />
              )}
              <div className="mt-1 flex gap-3 text-[13px]">
                <TextAction onClick={() => move(i, -1)} disabled={i === 0} label={`Move photo ${i + 1} earlier`}>
                  Earlier
                </TextAction>
                <TextAction onClick={() => move(i, 1)} disabled={i === photos.length - 1} label={`Move photo ${i + 1} later`}>
                  Later
                </TextAction>
                <TextAction tone="danger" onClick={() => onChange(photos.filter((_, idx) => idx !== i))} label={`Remove photo ${i + 1}`}>
                  Remove
                </TextAction>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div
        {...drop.handlers}
        className={`flex flex-wrap items-center gap-3 rounded-[3px] border border-dashed px-4 py-3 text-[13px] text-adm-muted ${drop.over ? 'border-adm-accent' : 'border-adm-line'}`}
      >
        <label className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-[3px] border border-adm-line bg-adm-panel px-3 text-sm font-medium text-adm-strong hover:bg-adm-subtle ${busy || room === 0 ? 'pointer-events-none opacity-60' : ''}`}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ImagePlus className="h-4 w-4" aria-hidden />}
          {busy ? 'Processing…' : 'Add photos'}
          <input
            type="file"
            multiple
            accept={IMAGE_ACCEPT}
            className="sr-only"
            aria-labelledby={`${id}-label`}
            disabled={busy || room === 0}
            onChange={(e) => {
              void add(Array.from(e.target.files ?? []));
              e.target.value = '';
            }}
          />
        </label>
        <span>{room === 0 ? 'The album is full.' : 'or drop images here. Several at once is fine.'}</span>
      </div>
      <p className="mt-2 text-[13px] text-adm-muted">{hint ?? ROLE_LABEL.content}</p>
      <ImageChecklist />
    </div>
  );
};
