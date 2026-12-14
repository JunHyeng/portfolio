import { useStats, type StatsRange } from '../api/stats';
import { previousRange } from './statsMath';

/**
 * 지금 기간 + 바로 앞 같은 길이 기간 (증감 ▲▼ 비교용, 9-2: API는 그대로 두고 한 번 더 부름).
 * 앞 기간을 못 받아도 화면은 그대로 보이고 증감만 빠진다.
 */
export default function useStatsCompare(range: StatsRange) {
  const current = useStats(range);
  const previous = useStats(previousRange(range), current.isSuccess);
  return {
    current,
    previous: previous.isSuccess && !previous.isPlaceholderData ? previous.data : undefined,
  };
}
