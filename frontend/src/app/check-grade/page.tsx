'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountCheckGrade } from '@/suqcd/check-grade';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountCheckGrade();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
