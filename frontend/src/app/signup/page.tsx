'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountSignup } from '@/suqcd/signup';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountSignup();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
