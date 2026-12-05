import type { AppStatus } from '../../data/types';
import { setStatus } from '../../data/store';

export const STATUS_LABEL: Record<AppStatus, string> = {
  none: '미분류',
  interested: '관심',
  planned: '지원 예정',
  applied: '지원 완료',
  excluded: '제외',
};

const ORDER: AppStatus[] = ['interested', 'planned', 'applied', 'excluded'];

/** 지원 상태 버튼(관심·지원 예정·지원 완료·제외). 같은 버튼을 다시 누르면 해제 */
export function StatusButtons({ jobId, status }: { jobId: string; status: AppStatus }) {
  return (
    <div className="jm-status" role="group" aria-label="지원 상태">
      {ORDER.map((s) => (
        <button
          key={s}
          type="button"
          className={`jm-chip${status === s ? ' is-on' : ''}`}
          aria-pressed={status === s}
          onClick={() => setStatus(jobId, status === s ? 'none' : s)}
        >
          {STATUS_LABEL[s]}
        </button>
      ))}
    </div>
  );
}
