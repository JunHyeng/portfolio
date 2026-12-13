import { apiRequest } from './client';

/** 업로드 규칙 (3-9 "업로드") — 서버도 파일 앞부분(서명)으로 다시 검사함 */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
/** 파일 고르기 창에 보일 형식 */
export const IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';

/** 올리기 전 화면에서 거르기 — 문제 없으면 null, 있으면 안내 문장 */
export function checkImageFile(file: File): string | null {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return `'${file.name}'은(는) 올릴 수 없는 형식이에요. JPG·PNG·WEBP만 올릴 수 있어요.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return `'${file.name}'은(는) ${mb}MB예요. 5MB 이하만 올릴 수 있어요.`;
  }
  if (file.size === 0) return `'${file.name}'은(는) 빈 파일이에요.`;
  return null;
}

/** POST /api/admin/uploads/image → 저장된 주소 (dev: 내 PC 임시 폴더, 운영: Cloudinary 1600px·webp) */
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const { url } = await apiRequest<{ url: string }>('/api/admin/uploads/image', {
    method: 'POST',
    formData,
  });
  return url;
}

/** 이력서 PDF (3-9) — 서버가 파일 앞부분(%PDF)으로 다시 검사 */
export const PDF_ACCEPT = '.pdf,application/pdf';

export function checkPdfFile(file: File): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) return `'${file.name}'은(는) PDF가 아니에요. PDF만 올릴 수 있어요.`;
  if (file.size > MAX_UPLOAD_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return `'${file.name}'은(는) ${mb}MB예요. 5MB 이하만 올릴 수 있어요.`;
  }
  if (file.size === 0) return `'${file.name}'은(는) 빈 파일이에요.`;
  return null;
}

/** POST /api/admin/uploads/resume → 저장된 주소 */
export async function uploadResume(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const { url } = await apiRequest<{ url: string }>('/api/admin/uploads/resume', {
    method: 'POST',
    formData,
  });
  return url;
}
