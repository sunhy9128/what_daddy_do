import { useEffect, useRef, useState } from 'react';
import { loadActiveTools, saveActiveTools, type StoredToolInstance } from '../../lib/storage';

export function useActiveTools(userId?: string) {
  const [activeTools, setActiveTools] = useState<StoredToolInstance[]>([]);

  useEffect(() => {
    if (!userId) return;
    loadActiveTools(userId).then(setActiveTools);
  }, [userId]);

  const ref = useRef(activeTools);
  ref.current = activeTools;
  useEffect(() => {
    if (!userId) return;
    saveActiveTools(userId, ref.current);
  }, [activeTools, userId]);

  return [activeTools, setActiveTools] as const;
}
