import { useQuery } from '@tanstack/react-query';

interface GeoLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
  count: number;
  service: string;
}

export function useGeoData() {
  return useQuery<GeoLocation[]>({
    queryKey: ['geo-locations'],
    queryFn: async () => {
      const res = await fetch('/api/geo');
      if (!res.ok) throw new Error('Failed to fetch geo data');
      return res.json();
    },
    refetchInterval: 60_000, // refresh every minute
  });
}
