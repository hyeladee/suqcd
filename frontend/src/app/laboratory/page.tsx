'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountLaboratory } from '@/suqcd/laboratory';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountLaboratory();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
