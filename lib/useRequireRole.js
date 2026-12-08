'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

// Redirects to /login (no session) or /home (wrong role). `ready` = safe to render.
export default function useRequireRole(role) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login');
    else if (user.role !== role) router.replace('/home');
  }, [user, loading, router, role]);

  return { user, logout, ready: !loading && !!user && user.role === role };
}
