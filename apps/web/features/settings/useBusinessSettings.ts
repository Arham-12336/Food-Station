import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchBusinessSettings, updateBusinessSettings } from './settings-api';

export const BUSINESS_SETTINGS_QUERY_KEY = ['business-settings'] as const;

export function useBusinessSettings() {
  return useQuery({
    queryKey: BUSINESS_SETTINGS_QUERY_KEY,
    queryFn: fetchBusinessSettings,
  });
}

export function useUpdateBusinessSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBusinessSettings,
    onSuccess: (settings) => {
      queryClient.setQueryData(BUSINESS_SETTINGS_QUERY_KEY, settings);
    },
  });
}
