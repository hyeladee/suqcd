'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountPasswordResetConfirm } from '@/suqcd/password-reset-confirm';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountPasswordResetConfirm();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
