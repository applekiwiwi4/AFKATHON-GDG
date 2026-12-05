import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { AutoRunControl } from './AutoRunControl';
import { setAutoRunEnabled } from './autoRun';

describe('AutoRunControl', () => {
  it('renders the toggle as a button with the current state', () => {
    setAutoRunEnabled(true);
    const on = renderToString(<AutoRunControl onRun={() => undefined} />);
    expect(on).toContain('<button');
    expect(on).toContain('자동 실행 끄기');
    expect(on).toContain('아직 실행한 적 없음');
    setAutoRunEnabled(false);
    const off = renderToString(<AutoRunControl onRun={() => undefined} />);
    expect(off).toContain('자동 실행 켜기');
    setAutoRunEnabled(true);
  });
});
