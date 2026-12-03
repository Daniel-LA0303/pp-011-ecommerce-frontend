'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/contexts/auth/hook/useAuth';

export function Guard({ roles, children }: { roles?: string[]; children: ReactNode }) {
  const { isReady, isAuthenticated, hasRole } = useAuth();
  const router = useRouter();

  const allowed = isAuthenticated && (!roles || hasRole(...roles));

  useEffect(() => {
    if (isReady && !allowed) router.replace('/');
  }, [isReady, allowed, router]);

  if (!isReady || !allowed) return null;

  return <>{children}</>;
}