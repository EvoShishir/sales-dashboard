import { useQuery } from '@tanstack/react-query';
import { fetchSales } from '../api';
import { SalesFilters } from '../types';

export function useSales(filters: SalesFilters) {
  return useQuery({
    queryKey: ['sales', filters],
    queryFn: () => fetchSales(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
