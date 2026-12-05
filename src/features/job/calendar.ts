import type { Job, Plan } from '../../data/types';

const ymd = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// RFC 5545 TEXT 이스케이프
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

function event(uid: string, day: Date, summary: string, stamp: string): string[] {
  return [
    'BEGIN:VEVENT',
    `UID:${uid}@jobmate`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${ymd(day)}`,
    `DTEND;VALUE=DATE:${ymd(addDays(day, 1))}`,
    `SUMMARY:${esc(summary)}`,
    'END:VEVENT',
  ];
}

/** 준비 할 일(오늘 + dueInDays, 없으면 오늘)과 마감일을 종일 일정으로 담은 .ics 문자열 */
export function buildIcs(job: Job, plan: Plan, today: Date = new Date()): string {
  const stamp = `${ymd(today)}T000000Z`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//JobMate//KO', 'CALSCALE:GREGORIAN'];
  for (const t of plan.todos.filter((t) => !t.done)) {
    lines.push(...event(`${job.id}-${t.id}`, addDays(today, t.dueInDays ?? 0), `[${job.company}] ${t.text}`, stamp));
  }
  const m = job.deadline && /^(\d{4})-(\d{2})-(\d{2})$/.exec(job.deadline);
  if (m) lines.push(...event(`${job.id}-deadline`, new Date(+m[1], +m[2] - 1, +m[3]), `[${job.company}] 지원 마감 · ${job.title}`, stamp));
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function downloadIcs(job: Job, plan: Plan): void {
  const url = URL.createObjectURL(new Blob([buildIcs(job, plan)], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `jobmate-${job.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
