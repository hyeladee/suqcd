'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountLogin } from '@/suqcd/login';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountLogin();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
