import { SalesFilters, SalesResponse } from './types';
import { tokenStorage } from './auth';

const API_BASE_URL = 'https://autobizz-425913.uc.r.appspot.com';

// Sales query keys for React Query
export const salesKeys = {
  all: ['sales'] as const,
  list: (filters: SalesFilters) => ['sales', filters] as const,
};

/**
 * Fetch sales data from the API
 * Now uses React Query's token storage instead of AuthService
 */
export async function fetchSales(filters: SalesFilters): Promise<SalesResponse> {
  // Get auth token from storage
  const tokenData = tokenStorage.get();

  if (!tokenData) {
    throw new Error('No valid authentication token. Please log in.');
  }

  // Build query string - API requires all parameters to be present (can be empty)
  const params = new URLSearchParams();

  params.append('startDate', filters.startDate || '');
  params.append('endDate', filters.endDate || '');
  params.append('priceMin', filters.priceMin || '');
  params.append('email', filters.email || '');
  params.append('phone', filters.phone || '');
  params.append('sortBy', filters.sortBy || 'date');
  params.append('sortOrder', filters.sortOrder || 'asc');
  params.append('after', filters.after || '');
  params.append('before', filters.before || '');

  const url = `${API_BASE_URL}/sales?${params.toString()}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'X-AUTOBIZZ-TOKEN': tokenData.token,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch sales data');
  }

  const data: SalesResponse = await response.json();
  return data;
}
