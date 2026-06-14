import { useQuery } from '@tanstack/react-query';

interface ServiceMetrics {
  services: {
    slug: string;
    status: string;
    latency: number;
    requestRate: string;
    errorRate: number;
    uptime: number;
  }[];
  totals: {
    requests: string;
    avgLatency: number;
    errorRate: number;
    activeServices: number;
  };
}

interface InfraMetrics {
  cpu: { usage: number; cores: number };
  memory: { usage: number; total: number; used: number };
  disk: { usage: number; total: number; used: number };
  network: { inBytes: number; outBytes: number };
  uptime: number;
  hostname: string;
  os: string;
}

interface LogEntry {
  timestamp: string;
  level: string;
  service: string;
  message: string;
}

interface LogsResponse {
  status: string;
  data: {
    resultType: string;
    result: LogEntry[];
  };
  _mock?: boolean;
  _error?: string;
}

interface LogsParams {
  query?: string;
  limit?: number;
  start?: string;
  end?: string;
  direction?: 'forward' | 'backward';
}

async function fetchJSON<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export function useServiceMetrics() {
  return useQuery<ServiceMetrics>({
    queryKey: ['metrics', 'services'],
    queryFn: () => fetchJSON<ServiceMetrics>('/api/metrics/services'),
    refetchInterval: 10_000,
  });
}

export function useInfraMetrics() {
  return useQuery<InfraMetrics>({
    queryKey: ['metrics', 'infrastructure'],
    queryFn: () => fetchJSON<InfraMetrics>('/api/metrics/infrastructure'),
    refetchInterval: 10_000,
  });
}

export function useLogs(params: LogsParams = {}) {
  const searchParams = new URLSearchParams();
  if (params.query) searchParams.set('query', params.query);
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.start) searchParams.set('start', params.start);
  if (params.end) searchParams.set('end', params.end);
  if (params.direction) searchParams.set('direction', params.direction);

  const queryString = searchParams.toString();
  const url = queryString ? `/api/logs?${queryString}` : '/api/logs';

  return useQuery<LogsResponse>({
    queryKey: ['logs', params],
    queryFn: () => fetchJSON<LogsResponse>(url),
    refetchInterval: 5_000,
  });
}
