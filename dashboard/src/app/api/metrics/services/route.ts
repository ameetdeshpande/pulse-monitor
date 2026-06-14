import { NextResponse } from 'next/server';

// TODO: Replace mock data with real Prometheus queries once the backend is connected.
// Planned queries:
//   - Service latency: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))
//   - Request rate: sum(rate(http_requests_total[1m])) by (service)
//   - Error rate: sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))

export async function GET() {
  const data = {
    services: [
      {
        slug: 'app-one',
        status: 'healthy',
        latency: 45,
        requestRate: '2.1k/min',
        errorRate: 0.02,
        uptime: 99.97,
      },
      {
        slug: 'app-two',
        status: 'healthy',
        latency: 32,
        requestRate: '800/min',
        errorRate: 0.01,
        uptime: 99.99,
      },
      {
        slug: 'app-three',
        status: 'healthy',
        latency: 12,
        requestRate: '1.5k/min',
        errorRate: 0.0,
        uptime: 100,
      },
    ],
    totals: {
      requests: '124.5k/hr',
      avgLatency: 45,
      errorRate: 0.02,
      activeServices: 3,
    },
  };

  return NextResponse.json(data);
}
