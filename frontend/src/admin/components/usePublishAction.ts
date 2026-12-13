import { useState } from 'react';
import { usePublish } from '../api/publish';

export type PublishMessage = { tone: 'ok' | 'error'; text: string } | null;

/**
 * [사이트에 반영] 누르기 + 결과 안내 문구 — PublishButton과 프로젝트 화면의 "반영 안 된 변경" 줄이 같이 쓴다.
 * 1분 안에 다시 누르면 서버가 429로 막고 안내 문구를 준다(그대로 보여 줌).
 */
export default function usePublishAction() {
  const publish = usePublish();
  const [message, setMessage] = useState<PublishMessage>(null);

  const run = () => {
    if (publish.isPending) return;
    setMessage(null);
    publish.mutate(undefined, {
      onSuccess: () =>
        setMessage({ tone: 'ok', text: '반영을 요청했습니다. 1~2분 뒤 사이트에 보입니다.' }),
      onError: (error) => setMessage({ tone: 'error', text: error.message }),
    });
  };

  return { run, isPending: publish.isPending, message };
}
