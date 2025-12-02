'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AuthResponse } from './types';

const API_BASE_URL = 'https://autobizz-425913.uc.r.appspot.com';
const TOKEN_STORAGE_KEY = 'autobizz-token';
const TOKEN_EXPIRY_KEY = 'autobizz-token-expiry';

// Auth query keys
export const authKeys = {
  auth: ['auth'] as const,
  token: ['auth', 'token'] as const,
};

// Token storage utilities
export const tokenStorage = {
  get(): { token: string; expiry: number } | null {
    if (typeof window === 'undefined') return null;

    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);

    if (!token || !expiry) return null;

    const expiryTime = parseInt(expiry, 10);

    // Check if token is expired
    if (Date.now() >= expiryTime) {
      this.clear();
      return null;
    }

    return { token, expiry: expiryTime };
  },

  set(token: string, expiry: number): void {
    if (typeof window === 'undefined') return;

    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(TOKEN_EXPIRY_KEY, expiry.toString());
  },

  clear(): void {
    if (typeof window === 'undefined') return;

    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
  },

  isValid(): boolean {
    const data = this.get();
    return data !== null && Date.now() < data.expiry;
  }
};

// API functions
async function loginApi(tokenType: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/getAuthorize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ tokenType }),
  });

  if (!response.ok) {
    throw new Error('Failed to get authorization token');
  }

  const data: AuthResponse = await response.json();

  // Calculate expiry time (expire is in seconds, convert to milliseconds)
  // Subtract 60 seconds as a buffer to refresh before actual expiry
  const expiryTime = Date.now() + (data.expire - 60) * 1000;

  // Store in localStorage
  tokenStorage.set(data.token, expiryTime);

  return data;
}

// React Query Hooks

/**
 * Hook to handle user login
 * @example
 * const loginMutation = useLogin();
 * loginMutation.mutate('your-token-type');
 */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (data) => {
      // Update the auth query cache
      queryClient.setQueryData(authKeys.auth, {
        isAuthenticated: true,
        token: data.token,
      });
    },
    onError: (error) => {
      console.error('Error logging in:', error);
      tokenStorage.clear();
    },
  });
}

/**
 * Hook to check authentication status
 * @example
 * const { data: authData, isLoading } = useAuthStatus();
 * if (authData?.isAuthenticated) { ... }
 */
export function useAuthStatus() {
  return useQuery({
    queryKey: authKeys.auth,
    queryFn: () => {
      const isAuthenticated = tokenStorage.isValid();
      const tokenData = tokenStorage.get();

      return {
        isAuthenticated,
        token: tokenData?.token ?? null,
      };
    },
    staleTime: 1000 * 60, // Consider data fresh for 1 minute
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
  });
}

/**
 * Hook to handle user logout
 * @example
 * const logoutMutation = useLogout();
 * logoutMutation.mutate();
 */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      tokenStorage.clear();
    },
    onSuccess: () => {
      // Clear all auth-related queries
      queryClient.setQueryData(authKeys.auth, {
        isAuthenticated: false,
        token: null,
      });
      queryClient.invalidateQueries({ queryKey: authKeys.auth });
    },
  });
}

/**
 * Hook to get the current auth token
 * Will throw an error if no valid token is available
 */
export function useAuthToken() {
  return useQuery({
    queryKey: authKeys.token,
    queryFn: async () => {
      const tokenData = tokenStorage.get();

      if (!tokenData) {
        throw new Error('No valid authentication token. Please log in.');
      }

      return tokenData.token;
    },
    staleTime: 1000 * 60, // Consider data fresh for 1 minute
    retry: false, // Don't retry if token is missing
  });
}

// Legacy AuthService class for backward compatibility
// Recommend migrating to React Query hooks above
export class AuthService {
  static async login(tokenType: string): Promise<string> {
    const data = await loginApi(tokenType);
    return data.token;
  }

  static async getToken(): Promise<string> {
    const tokenData = tokenStorage.get();

    if (!tokenData) {
      throw new Error('No valid authentication token. Please log in.');
    }

    return tokenData.token;
  }

  static isAuthenticated(): boolean {
    return tokenStorage.isValid();
  }

  static logout(): void {
    tokenStorage.clear();
  }

  static clearToken(): void {
    tokenStorage.clear();
  }
}
