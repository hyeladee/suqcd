'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountPasswordReset } from '@/suqcd/password-reset';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountPasswordReset();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
