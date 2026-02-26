'use client';

import { useEffect } from 'react';
import { initGlobals } from '@/suqcd/base';
import { mountShipments } from '@/suqcd/shipments';
import { ReactRoot } from '@/suqcd/react-root';

export default function Page() {
  useEffect(() => {
    initGlobals();
    const cleanup = mountShipments();
    return () => cleanup?.();
  }, []);

  return <ReactRoot />;
}
