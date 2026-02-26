'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountLanding } from '@/suqcd/landing';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountLanding();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
