import { useEffect, useState } from 'react';
import { subscribe } from '../../data/store';

/** store 값을 읽고, 저장소가 바뀌면 다시 읽는다 */
export function useStoreValue<T>(read: () => T): T {
  const [v, setV] = useState<T>(read);
  useEffect(() => {
    setV(read());
    return subscribe(() => setV(read()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}
