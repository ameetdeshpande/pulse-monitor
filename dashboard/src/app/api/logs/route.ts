import { NextRequest, NextResponse } from 'next/server';

const LOKI_URL = process.env.LOKI_URL || 'http://127.0.0.1:3100';

function generateMockLogs() {
  const levels = ['info', 'warn', 'error', 'debug'] as const;
  const services = ['app-one', 'app-two', 'app-three'];
  const messages = [
    'Request processed successfully',
    'Connection pool initialized',
    'Cache miss for key user:session:abc123',
    'Health check passed',
    'Database query completed in 23ms',
    'Rate limit threshold approaching',
    'TLS certificate renewal scheduled',
    'Deployment rollout complete',
    'Memory usage above 80% threshold',
    'Incoming webhook received from stripe',
    'Background job queue depth: 42',
    'Failed to connect to redis, retrying...',
    'Authentication token refreshed',
    'Garbage collection pause: 12ms',
    'New upstream dependency version detected',
  ];

  const now = Date.now();
  return messages.map((message, i) => ({
    timestamp: new Date(now - i * 30000).toISOString(),
    level: levels[i % levels.length],
    service: services[i % services.length],
    message,
  }));
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query') || '{job=~".+"}';
  const limit = searchParams.get('limit') || '100';
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const direction = searchParams.get('direction') || 'backward';

  try {
    const params = new URLSearchParams({ query, limit, direction });
    if (start) params.set('start', start);
    if (end) params.set('end', end);

    const response = await fetch(
      `${LOKI_URL}/loki/api/v1/query_range?${params.toString()}`
    );
    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    // If Loki is unavailable, return mock data so the dashboard still renders
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.warn(`Loki proxy failed (${message}), returning mock logs`);

    return NextResponse.json({
      status: 'success',
      data: {
        resultType: 'streams',
        result: generateMockLogs(),
      },
      _mock: true,
      _error: message,
    });
  }
}
