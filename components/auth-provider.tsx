'use client';

import { createContext, useContext, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStatus, useLogout } from '@/lib/auth';

interface AuthContextType {
  isAuthenticated: boolean;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  logout: () => {},
  isLoading: true,
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  // Use React Query hooks for auth state
  const { data: authData, isLoading } = useAuthStatus();
  const logoutMutation = useLogout();

  const isAuthenticated = authData?.isAuthenticated ?? false;

  useEffect(() => {
    // Only handle redirects after loading is complete
    if (isLoading) return;

    // Redirect to login if not authenticated and not already on login page
    if (!isAuthenticated && pathname !== '/login') {
      router.push('/login');
    }
    // Redirect to dashboard if authenticated and on login page
    else if (isAuthenticated && pathname === '/login') {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  const logout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push('/login');
      },
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
