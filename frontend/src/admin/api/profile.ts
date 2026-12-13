import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './client';

/** 프로필 저장 본문 (3-9 "프로필") — 사진·이력서는 업로드로 받은 주소, 비우면 null */
export type ProfileBody = {
  nameKo: string;
  nameEn: string;
  title: string;
  tagline: string;
  summary: string;
  email: string;
  photoUrl: string | null;
  resumeUrl: string | null;
};

/** GET /api/admin/profile (id 없음, 1개뿐) */
export type Profile = ProfileBody & { updatedAt: string };

export const profileQueryKey = ['profile'] as const;

export function useProfile() {
  return useQuery({
    queryKey: profileQueryKey,
    queryFn: ({ signal }) => apiRequest<Profile>('/api/admin/profile', { signal }),
  });
}

/** PUT /api/admin/profile — 성공하면 받은 값으로 캐시를 바꿈 */
export function useSaveProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ProfileBody) =>
      apiRequest<Profile>('/api/admin/profile', { method: 'PUT', json: body }),
    onSuccess: (saved) => queryClient.setQueryData(profileQueryKey, saved),
  });
}
