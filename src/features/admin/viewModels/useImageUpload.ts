import { useState } from 'react';
import { uploadImage, type ImageFolder, type ImageRole, type UploadedImage } from '../../../shared/models/adminService';
import { notify } from './adminStore';

/** Formats accepted by the upload (the server converts each to JPEG, or PNG when transparent). */
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/tiff';

export const ROLE_LABEL: Record<ImageRole, string> = {
  hero: 'Hero / cover (2560px wide)',
  content: 'Content image (1600px wide)',
  thumb: 'Thumbnail / portrait (800px wide)',
};

/** "1.2 MB", "380 KB". */
export const fileSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/**
 * Uploads website images the same way everywhere (News cover, Gallery,
 * Officers, Events): the raw file goes to the API, which applies the export
 * checklist and stores it in Cloudflare R2. `name` (the title) gives the
 * file its SEO name. Keeps the last result so the view can show what the
 * server did to the file.
 */
export const useImageUpload = (opts: { role: ImageRole; folder: ImageFolder; name?: string }) => {
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<UploadedImage | null>(null);

  /** Uploads each file in turn; returns the stored images (failed ones are skipped with a message). */
  const upload = async (files: File[]): Promise<UploadedImage[]> => {
    if (!files.length) return [];
    setBusy(true);
    const out: UploadedImage[] = [];
    try {
      for (const f of files) {
        try {
          out.push(await uploadImage(f, opts));
        } catch (e) {
          notify(`${f.name}: ${e instanceof Error ? e.message : 'could not upload.'}`, 'error');
        }
      }
      if (out.length) setLast(out[out.length - 1]!);
      return out;
    } finally {
      setBusy(false);
    }
  };

  return { busy, last, upload };
};
