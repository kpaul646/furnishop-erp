import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export function useSalesData(period = 'daily') {
  return useQuery({
    queryKey: ['sales-data', period],
    queryFn: async () => {
      const res = await api.get('/reports/sales', { params: { period } });
      return res.data.data;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

export function useStoreSales(storeId: string) {
  return useQuery({
    queryKey: ['store-sales', storeId],
    queryFn: async () => {
      const res = await api.get('/stores/' + storeId + '/dashboard');
      return res.data.data;
    },
    enabled: !!storeId,
  });
}
