import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './client';

/**
 * 경력·자격증·기술·링크 공통 API (3-9 "경력·자격증·기술·링크 공통").
 * GET 목록(순서대로) · POST 생성(맨 뒤) · PUT /{id} 수정 · DELETE /{id} · PUT /order { ids }.
 * 응답 한 줄 = 저장 값 + id·sortOrder·updatedAt.
 */
export type ListItem<B> = B & { id: number; sortOrder: number; updatedAt: string };

export function createListResource<B extends object>(path: string, key: string) {
  type Item = ListItem<B>;
  const queryKey = [key] as const;

  /** 목록 (순서대로) */
  function useList() {
    return useQuery({
      queryKey,
      queryFn: ({ signal }) => apiRequest<Item[]>(path, { signal }),
    });
  }

  /** 화면에 먼저 반영하고, 실패하면 되돌림 (프로젝트 목록과 같은 틀) */
  function useOptimistic<V>(
    mutationFn: (variables: V) => Promise<unknown>,
    apply: (list: Item[], variables: V) => Item[],
  ) {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn,
      onMutate: async (variables: V) => {
        await queryClient.cancelQueries({ queryKey });
        const previous = queryClient.getQueryData<Item[]>(queryKey);
        if (previous) queryClient.setQueryData(queryKey, apply(previous, variables));
        return { previous };
      },
      onError: (_error, _variables, context) => {
        if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      },
      onSettled: () => queryClient.invalidateQueries({ queryKey }),
    });
  }

  /** 저장 — id가 없으면 생성(POST, 201) / 있으면 수정(PUT). 받은 값으로 목록을 바로 고침 */
  function useSave() {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: ({ id, body }: { id: number | null; body: B }) =>
        id === null
          ? apiRequest<Item>(path, { method: 'POST', json: body })
          : apiRequest<Item>(`${path}/${id}`, { method: 'PUT', json: body }),
      onSuccess: (saved) =>
        queryClient.setQueryData<Item[]>(queryKey, (list) => {
          if (!list) return list;
          return list.some((item) => item.id === saved.id)
            ? list.map((item) => (item.id === saved.id ? saved : item))
            : [...list, saved];
        }),
      onSettled: () => queryClient.invalidateQueries({ queryKey }),
    });
  }

  /** 순서 변경 — 모든 id를 새 순서대로 */
  function useReorder() {
    return useOptimistic(
      (ids: number[]) => apiRequest<Item[]>(`${path}/order`, { method: 'PUT', json: { ids } }),
      (list, ids) => {
        const byId = new Map(list.map((item) => [item.id, item]));
        return ids.flatMap((id, index) => {
          const item = byId.get(id);
          return item ? [{ ...item, sortOrder: index + 1 }] : [];
        });
      },
    );
  }

  /** 삭제 (서버가 남은 순서를 1부터 다시 매김) */
  function useDelete() {
    return useOptimistic(
      (id: number) => apiRequest<void>(`${path}/${id}`, { method: 'DELETE' }),
      (list, id) =>
        list
          .filter((item) => item.id !== id)
          .map((item, index) => ({ ...item, sortOrder: index + 1 })),
    );
  }

  return { queryKey, useList, useSave, useReorder, useDelete };
}

export type ListResource<B extends object> = ReturnType<typeof createListResource<B>>;
