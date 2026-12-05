import { useEffect, useState } from 'react';
import { subscribe } from '../../data/store';
import { progressSummaryText, readProgressSummary } from './progressSummary';

/** 준비 현황 한 줄(텍스트만, 버튼·링크 없음). 저장소가 바뀌면 다시 읽는다 */
export function ProgressSummaryLine() {
  const [summary, setSummary] = useState(readProgressSummary);
  useEffect(() => {
    setSummary(readProgressSummary());
    return subscribe(() => setSummary(readProgressSummary()));
  }, []);
  if (!summary) return null;
  return <p className="jm-run__progress">{progressSummaryText(summary)}</p>;
}
