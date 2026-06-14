import { NextRequest, NextResponse } from 'next/server';

const PROMETHEUS_URL = process.env.PROMETHEUS_URL || 'http://127.0.0.1:9090';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query');
  const time = searchParams.get('time');
  const start = searchParams.get('start');
  const end = searchParams.get('end');
  const step = searchParams.get('step');

  if (!query) {
    return NextResponse.json(
      { error: 'Missing required parameter: query' },
      { status: 400 }
    );
  }

  try {
    let endpoint: string;
    const params = new URLSearchParams({ query });

    if (start && end) {
      // Range query
      endpoint = `${PROMETHEUS_URL}/api/v1/query_range`;
      params.set('start', start);
      params.set('end', end);
      if (step) {
        params.set('step', step);
      }
    } else {
      // Instant query
      endpoint = `${PROMETHEUS_URL}/api/v1/query`;
      if (time) {
        params.set('time', time);
      }
    }

    const response = await fetch(`${endpoint}?${params.toString()}`);
    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Failed to query Prometheus: ${message}` },
      { status: 500 }
    );
  }
}
